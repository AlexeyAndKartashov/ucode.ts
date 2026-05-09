import type { Maybe } from '@aak-core/types'
import { isArray, isNonNullable, isPlainObject, toString } from 'ucode-loudash'

declare global {
  interface Error {
    cause?: Maybe<Error>
    code?: Maybe<number>
  }
}

const ERROR_SYMBOL = '\x00__ucode_ts_error__\x00'

export function isError(arg: unknown): arg is Error {
  if (!isPlainObject(arg)) {
    return false
  }

  if (arg[ERROR_SYMBOL]) {
    return true
  }

  return 'type' in arg && 'stacktrace' in arg && isArray(arg['stacktrace'])
}

const ERR_PROTO: ErrorPrototype = {
  tostring(prefix?: string): string {
    return `${prefix ?? ''}${this.message}${
      // prettier-ignore
      isError(this.cause)
        ? this.cause.tostring('\nCaused by: ')
        : this.cause
          ? toString(this.cause)
          : ''
    }`
  },
}

/** system error has stange behavior with some properties when its `print/-f`, normalize it */
function fixupError(arg: object) {
  // @ts-expect-error
  if (arg[ERROR_SYMBOL]) return

  // @ts-expect-error
  arg[ERROR_SYMBOL] = true
  // @ts-expect-error
  arg.message = ('message' in arg ? `${arg.message}` : arg.tostring()) || ''
  // @ts-expect-error
  arg.type = `${arg.type}`
  // arg.stacktrace = arg.stacktrace
}

type ErrorOpts = {
  cause?: unknown /* Error | IStringable */
  type?: Error['type']
  code?: Maybe<number>
}

export function Error(arg?: unknown /* string | Error | IStringable */, opts?: ErrorOpts): Error {
  const { cause, type, code = null } = opts ?? {}

  if (isError(arg)) {
    fixupError(arg)

    cause && (arg.cause = Error(cause))
    return arg
  }

  let stacktrace: Error['stacktrace']
  try {
    die()
  } catch (err2) {
    // emulate Error.captureStackTrace
    stacktrace = splice((err2 as Error).stacktrace, 0, 1)
  }

  const error: Error = proto(
    {
      message: isNonNullable(arg) ? toString(arg) : '',
      type: type ?? 'Error',
      code,
      stacktrace,
      [ERROR_SYMBOL]: true,
    },
    ERR_PROTO,
  )

  cause && (error.cause = Error(cause))

  return error
}
