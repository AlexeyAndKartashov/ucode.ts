import { isArray, isPlainObject, toString } from 'ucode-lib-loudash'

declare global {
  interface Error {
    cause?: unknown
  }
}

export function isError(arg: unknown): arg is Error {
  if (!isPlainObject(arg)) {
    return false
  }

  if ('type' in arg && 'stacktrace' in arg && isArray(arg['stacktrace'])) {
    // if (/* 'tostring' in arg && */ isFunction(arg['tostring'])) {
    return true
  }

  return false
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
  arg.message = ('message' in arg ? `${arg.message}` : arg.tostring()) || ''
  // @ts-expect-error
  arg.type = `${arg.type}`
  // arg.stacktrace = arg.stacktrace

  proto(arg, ERR_PROTO)
}

export function Error(arg: string | Error | IStringable, opts?: { cause?: Error | IStringable }): Error {
  const { cause } = opts ?? {}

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
      message: toString(arg),
      type: 'Error' as Error['type'],
      stacktrace,
    },
    ERR_PROTO,
  )

  cause && (error.cause = Error(cause))

  return error
}
