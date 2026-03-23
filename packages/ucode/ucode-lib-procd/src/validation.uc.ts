import type { TUbusServiceValidate, TUbusServiceValidateRules } from '@types-ubus/procd/service'
import type { Expects, IsExtends, Maybe, MaybeArray } from '@ucode-ts/types'
import { flow, forEach, forEachObject, isArray, isEmpty, isNonNullable, isNullable, reduce } from 'ucode-lib-loudash'
import { createFlatry } from 'ucode-lib-flatry'
import { exec, shellquote } from 'ucode-lib-sysutils'
import * as uci from 'uci'

const flatryUci = createFlatry(uci.error)

type TValidationRuleString = `${string}:${string}`
type TValidationRuleTuple = [property: string, rule: string, defaultValue?: string]

const ordColon = ord(':')
const ordBackslash = ord('\\')

function parseRuleString2Tuple(str: TValidationRuleString): Maybe<TValidationRuleTuple> {
  const tuple: string[] = []
  let item = ''

  for (let i = 0, len = length(str); i < len; i++) {
    const currentOrd = ord(str, i)
    const isBreak = currentOrd === ordColon && i >= 0 && ord(str, i - 1) !== ordBackslash

    if (isBreak) {
      push(tuple, item)
      item = ''
    } else if (currentOrd) {
      item += uchr(currentOrd)
    }
  }

  length(item) && push(tuple, item)

  const size = length(tuple)

  return size >= 2 && size <= 3 ? (tuple as TValidationRuleTuple) : null
}

function parseRuleTuple2String(tuple: TValidationRuleTuple): TValidationRuleString {
  return join(':', tuple) as TValidationRuleString
}

function getRealValue(value: unknown): Maybe<unknown> {
  return !isEmpty(value) ? loadstring(`return ${value}`, { raw_mode: true })() : null
}

function parseValidateDataResult(validateResult: string) {
  let varName: string = ''
  let value: string = ''
  let isValueQuoteOpened = false
  let state: 'varname' | 'value' | 'unset' = 'varname'

  const data: Record<string, unknown> = {}

  for (let idx = 0, len = length(validateResult); idx < len; idx++) {
    const chr = substr(validateResult, idx, 1)
    const prevChr = substr(validateResult, idx - 1, 1)

    let isEscaped = false
    if (chr === '\\') {
      continue
    } else if (prevChr === '\\') {
      isEscaped = true
    }

    switch (state) {
      case 'varname':
        if (chr !== '=' && chr !== ' ') {
          varName += chr
        } else if (varName === 'unset') {
          state = 'unset'
          varName = ''
          idx += 3
        } else {
          data[varName] = null
          state = 'value'
        }
        break

      case 'value': {
        if (chr === "'" && !isEscaped) {
          isValueQuoteOpened = !isValueQuoteOpened
        }

        if (isValueQuoteOpened || (chr !== ';' && chr !== ' ')) {
          value += chr
        } else if (!isValueQuoteOpened) {
          switch (chr) {
            case ' ': // space
              if (isEscaped) {
                data[varName] ??= []
                const realValue = getRealValue(value)
                value = ''

                // @ts-expect-error
                push(data[varName], realValue)
              }
              break

            case ';':
              const realValue = getRealValue(value)

              if (isArray(data[varName])) {
                // @ts-expect-error
                push(data[varName], realValue)
              } else {
                data[varName] = realValue
              }

              varName = ''
              value = ''
              isValueQuoteOpened = false

              state = 'varname'
              idx += 1

              break
          }
        }
        break
      }
      case 'unset':
        if (chr !== ';') {
          varName += chr
        } else {
          data[varName] = null

          varName = ''
          value = ''
          state = 'varname'
          idx += 1
        }
        break
    }
  }

  return data
}

// prettier-ignore
type TValidationRulesData<Rules extends TValidationRuleString> = {
  [K in Rules extends `${infer Prop extends string}:${string}`
    ? Prop
    : never
  ]: MaybeArray<string | number | null>
}

// @ts-expect-error
type TValidationServiceSectionRulesTest = Expects<
  IsExtends<TValidationServiceSectionRules<TValidationRuleString>, TUbusServiceValidateRules>
>

function parseRulesString2Tuples<const Rules extends TValidationRuleString>(rules: Rules[]): TValidationRuleTuple[] {
  return flow(
    () => map(rules, (rule) => parseRuleString2Tuple(rule)),
    (_) => filter(_, isNonNullable),
  )()
}

function validateSection<
  const ConfigName extends ISystem['configs'],
  const SectionName extends string,
  const Rules extends TValidationRuleString,
>(
  packageName: ConfigName,
  sectionName: SectionName,
  rules: Rules[],
): {
  isValid: boolean
  data: TValidationRulesData<Rules>
  errors: string[]
  messages: string[]
} {
  const rulesTuples = parseRulesString2Tuples(rules)

  const rulesArgv = flow(
    () => map(rulesTuples, (item) => shellquote(parseRuleTuple2String(item))),
    (_) => join(' ', _),
  )()

  const { stdout, stderr } = exec(
    `/sbin/validate_data ${shellquote(packageName)} '' ${shellquote(sectionName)} ${rulesArgv}`,
    ({ code, stdout, stderr }) => {
      if (isNullable(code)) return {}

      return {
        stdout: stdout.read('all'),
        stderr: stderr.read('all'),
      }
    },
  )

  if (!stdout && !stderr) die('Validation has empty results')

  const data = parseValidateDataResult(stdout ?? '')
  const errors: string[] = []
  const messages: string[] = []

  forEach(split(stderr ?? '', '\n'), (line) => {
    const isLineInvalid = !!match(line, /with false$/)

    if (isLineInvalid) {
      push(errors, line)
    } else {
      push(messages, line)
    }
  })

  return {
    isValid: !length(errors),
    data: data as TValidationRulesData<Rules>,
    errors,
    messages,
  }
}

// prettier-ignore
type TValidationServiceSectionRules<Rules extends TValidationRuleString> = {
  [K in Rules extends `${infer Prop extends string}:${string}`
    ? Prop
    : never
  ]: Rules extends `${K}:${infer Rule extends string}:${string}`
    ? Rule
    : Rules extends `${K}:${infer Rule extends string}`
      ? Rule
      : never
}

type TRulesConfig = {
  // [Package in ISystem['configs']]: { // todo ISystem['configs']
  [Package in string]: {
    [Type in string]: TValidationRuleString[]
  }
}

type TValidationData<Config extends TRulesConfig> = {
  [Package in keyof Config]: {
    [Type in keyof Config[Package]]: TValidationRulesData<Config[Package][Type][number]>
  }
}

// prettier-ignore
type TValidationUbusRules<Config extends TRulesConfig> = Array<
  keyof Config extends infer Package
    ? Package extends keyof Config
      ? keyof Config[Package] extends infer Type
        ? Type extends keyof Config[Package]
          ? {
              package: Package
              type: Type
              rules: TValidationServiceSectionRules<Config[Package][Type][number]>
            }
          : never
        : never
      : never
    : never
>

type TValidationErrors<Config extends TRulesConfig> = {
  [Package in keyof Config]: {
    [Type in keyof Config[Package]]: string[]
  }
}

type TValidationMessages<Config extends TRulesConfig> = TValidationErrors<Config>

export function uciLoadValidate<const C extends TRulesConfig>(
  config: C,
): {
  isValid: boolean
  data: TValidationData<C>
  ubusValidates: TValidationUbusRules<C>
  errors: TValidationErrors<C>
  messages: TValidationMessages<C>
} {
  let isValid = true

  const data = {} as {
    [configName in ISystem['configs']]: {
      [sectionType in string]: TValidationRulesData<TValidationRuleString>
    }
  }

  const ubusValidates: TUbusServiceValidate[] = []

  const errors = {} as {
    [configName in ISystem['configs']]: {
      [sectionName in string]: string[]
    }
  }

  const messages = {} as {
    [configName in ISystem['configs']]: {
      [sectionName in string]: string[]
    }
  }

  const [isError, res] = flatryUci(() => {
    const cursor = uci.cursor()

    forEachObject(config, (key, rulesBySectionType) => {
      const configName = key as ISystem['configs']

      forEachObject(rulesBySectionType, (key, sectionRules) => {
        const sectionType = key as string

        const ubusValidate: TUbusServiceValidate = {
          package: configName,
          type: sectionType,
          rules: reduce(
            parseRulesString2Tuples(sectionRules),
            (acc, tuple) => ({ ...acc, [tuple[0]]: tuple[1] }),
            {} as TUbusServiceValidateRules,
          ),
        }

        push(ubusValidates, ubusValidate)

        cursor.foreach(configName, sectionType, (section) => {
          const sectionName = section['.name']

          const {
            isValid: isSectionValid,
            data: sectionData,
            errors: sectionErrors,
            messages: sectionMessages,
          } = validateSection(configName, sectionName, sectionRules)

          isValid = !isValid ? isValid : isSectionValid

          data[configName] ??= {}
          data[configName][sectionName] ??= sectionData

          errors[configName] ??= {}
          errors[configName][sectionName] ??= sectionErrors

          messages[configName] ??= {}
          messages[configName][sectionName] ??= sectionMessages
        })
      })
    })
  })

  if (isError) die(res)

  return {
    isValid,
    data: data as TValidationData<C>,
    ubusValidates: ubusValidates as TValidationUbusRules<C>,
    errors: errors as TValidationErrors<C>,
    messages: messages as TValidationMessages<C>,
  }
}
