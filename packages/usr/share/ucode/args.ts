import { isArray, isEmpty, reduce, isNullable, startsWith } from 'loudash'
import type { Maybe } from 'ucode-tsutils'

// exit(UBUS_STATUS_PERMISSION_DENIED);

export const ARG_NO_VALUE = 0
export const ARG_OPTIONAL_VALUE = 1
export const ARG_REQUIRED_VALUE = 2

type ARG_VALUE_TYPE = typeof ARG_NO_VALUE | typeof ARG_OPTIONAL_VALUE | typeof ARG_REQUIRED_VALUE

export type ArgDefinition = [
  argName: string,
  argShortName?: Maybe<string>,
  valueType?: Maybe<ARG_VALUE_TYPE>,
  noValueDefault?: Maybe<string>,
]

export type ParsedArgument = [string, string]

export function parse(
  argv: string[],
  definitions: ArgDefinition[],
  // asd: boolean,
  opts?: {
    preferShortnames?: boolean
    silent?: boolean
  },
): ParsedArgument[] {
  assert(isArray(argv), 'invalid argv')
  assert(isArray(definitions), 'invalid argv definitions')

  const preferShortnames = opts?.preferShortnames || false
  const silent = opts?.silent || false

  const argsByLongName = reduce(
    definitions,
    (acc, item) => {
      const longName = trim(item[0])
      longName && (acc[longName] = item)

      return acc
    },
    {} as Record<string, ArgDefinition>,
  )

  const argsByShortName = reduce(
    definitions,
    (acc, item) => {
      const shortName = item[1] ? trim(item[1]) : null
      shortName && (acc[shortName] = item)

      return acc
    },
    {} as Record<string, ArgDefinition>,
  )

  const retVal: ParsedArgument[] = []

  for (let i = 0; i < length(argv); i++) {
    const arg = argv[i]

    if (!arg) continue

    let def: Maybe<ArgDefinition> = null
    let value: Maybe<string> = null

    switch (true) {
      case startsWith(arg, '--'): {
        // is longName option
        const stmt = substr(arg, 2)
        const kv = split(stmt, '=')
        const longName = kv[0]

        if (longName) {
          def = argsByLongName[longName] ?? null
          value = join('', slice(kv, 1)) || null
        }

        break
      }

      case startsWith(arg, '-'):
        // is shortName option
        const stmt = substr(arg, 1)
        const shortName = substr(stmt, 0, 1)

        value = substr(stmt, 1) || null

        if (shortName) {
          def = argsByShortName[shortName] ?? null

          if (isEmpty(value)) {
            const nextArg = argv[i + 1]

            if (nextArg && !startsWith(nextArg, '-')) {
              value = nextArg || null
              i++
            }
          }
        }

        break

      default:
        // do nothing
        continue
    }

    if (!def) {
      if (silent) continue
      else die(`unknown arg '${arg}'`)
    } else {
      const name = preferShortnames ? def[1] || def[0] : def[0] || def[1]

      const valueType = def[2]
      const noValueDefault = def[3]

      switch (valueType) {
        case ARG_NO_VALUE:
          if (!isEmpty(value)) {
            if (silent) continue
            else die(`invalid arg '${name}': must not have a value, '${value}' given`)
          } else if (!isNullable(noValueDefault)) {
            value = noValueDefault
          }

          break

        case ARG_REQUIRED_VALUE:
          if (isEmpty(value)) {
            if (silent) continue
            else die(`invalid arg '${name}': value required`)
          } else {
            continue
          }

        case ARG_OPTIONAL_VALUE:
        default: {
          if (isEmpty(value) && !isNullable(noValueDefault)) {
            value = noValueDefault
          }

          // do nothing
          break
        }
      }

      push(retVal, [name, value])
    }
  }

  return retVal
}
