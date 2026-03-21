import { entries, every, guardNever, isBoolean, isEmpty, isFunction, isNumber, isString, mapJoinNonEmpty, toArray, toString } from 'loudash'
import type { FixOptionals, Maybe, MaybeArray, TPrimitive, UnwrapArray } from 'ucode-tsutils'
import type { TValue, TValueBoolean, TValueNumeric, Multiline } from './types.d.ts'

export type TOcservOptionRenderableValue = TValue | TValueNumeric | TValueBoolean

export function isOptionRenderableValue(arg: unknown): arg is TOcservOptionRenderableValue {
  return isString(arg) || isNumber(arg) || isBoolean(arg)
}

type TOcservOptionValue = Maybe<Multiline<Maybe<TOcservOptionRenderableValue>>>

function isOptionValue(arg: unknown): arg is TOcservOptionValue {
  return every(toArray(arg), (arg) => isOptionRenderableValue(arg))
}

export function option<Value extends TOcservOptionValue>(
  name: string,
  value: Value | (() => Value),
  opts?: {
    /** @default true */
    kebabCaseName?: boolean
    /** @default true */
    quoteValue?: boolean
  },
): Maybe<string> {
  const { kebabCaseName = true, quoteValue = true } = opts ?? {}

  const val = isFunction(value) ? value() : value

  if (!isOptionValue(val)) return null

  // prettier-ignore
  return mapJoinNonEmpty(toArray(val), (val) => {
    if (isEmpty(val)) return null

    const resultName = kebabCaseName ? replace(name, '_', '-') : name
    let resultVal = isString(val) ? trim(val) : val

    switch(true) {
      case isString(resultVal):
        switch (resultVal) {
          case 'true':
          case 'yes':
            resultVal = true
            break;
          case 'false':
          case 'no':
            resultVal = false
            break;
          default:
            resultVal = quoteValue ? `"${resultVal}"` : resultVal
            break;
        }
        break;
      case isNumber(resultVal):
      case isBoolean(resultVal):
        // do nothing
        break;
      default:
        guardNever(resultVal)
    }

    return `${resultName} = ${resultVal}`
  }, '\n')
}

type CfgObject = {
  // without nested arrays in values
  [k in string]?: MaybeArray<CfgObject | TPrimitive> | null
}

export type CfgSpec<Cfg extends CfgObject> = {
  [K in Exclude<keyof Cfg, CfgSpecKeysWithSimpleValues<Cfg>>]-?: TCfgSpecRenderer<Cfg, K>
} & {
  [K in CfgSpecKeysWithSimpleValues<Cfg>]?: Maybe<TCfgSpecRenderer<Cfg, K>>
}

// prettier-ignore
type CfgSpecKeysWithSimpleValues<Cfg extends object> =
  keyof Cfg extends infer K
    ? K extends keyof Cfg
      ? NonNullable<UnwrapArray<Cfg[K]>> extends TOcservOptionRenderableValue
        ? K
        : never
      : never
    : never

type TCfgSpecRenderer<Ctx extends object, K extends keyof Ctx> = (
  name: K,
  value: FixOptionals<NonNullable<Ctx[K]>>,
) => Maybe<TOcservOptionRenderableValue>

export function config<const Cfg extends CfgObject>(cfg: Cfg, spec: CfgSpec<NoInfer<Cfg>>): string {
  // prettier-ignore
  return mapJoinNonEmpty(entries(cfg), ([propName, value]) => {
    if (isEmpty(value)) return null

    if (propName in spec) {
      // @ts-expect-error
      return spec[propName](propName, value)
    } if (isOptionValue(value)) {
      return option(propName, value)
    }

    // return toString(`${propName} = ${value}`)
    return toString(value)
  }, '\n\n')
}
