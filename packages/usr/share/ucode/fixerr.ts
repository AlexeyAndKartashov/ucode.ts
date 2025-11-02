import { isArray, isFunction, isPlainObject } from 'loudash'
import type { TUnknownObject } from 'ucode-tsutils'

declare global {
  interface Error {
    cause?: Error
  }
}

const errProto: ErrorPrototype = {
  tostring(prefix?: string): string {
    return `${prefix ?? ''}${this.message}${this.cause ? this.cause.tostring('\nCaused by: ') : ''}`
  },
}

/** system error has stange behavior with some properties when its `print/-f`, normalize it */
function fixupError(arg: TUnknownObject) {
  // @ts-expect-error
  arg.message = ('message' in arg ? `${arg.message}` : arg.tostring()) || ''
  // @ts-expect-error
  arg.type = `${arg.type}`
  // arg.stacktrace = arg.stacktrace

  proto(arg, errProto)
}

export function isError(arg: unknown): arg is Error {
  if (!isPlainObject(arg)) {
    return false
  }

  if ('type' in arg && 'stacktrace' in arg && isArray(arg['stacktrace'])) {
    // if (/* 'tostring' in arg && */ isFunction(arg['tostring'])) {
    fixupError(arg)

    return true
  }

  return false
}

export function Error<T>(arg: T | Error | IToStringable, opts?: { cause?: Error | IToStringable }): Error {
  const { cause } = opts ?? {}

  if (isError(arg)) {
    cause && (arg.cause = Error(cause))
    return arg
  }

  let stacktrace: Error['stacktrace']
  try {
    die()
  } catch (err2) {
    // simulate Error.captureStackTrace
    stacktrace = splice((err2 as Error).stacktrace, 0, 1)
  }

  const error: Error = proto(
    {
      message: isPlainObject(arg) && /* 'tostring' in arg && */ isFunction(arg['tostring']) ? arg['tostring']() : `${arg}`,
      type: 'Error' as Error['type'],
      stacktrace,
    },
    errProto,
  )

  cause && (error.cause = Error(cause))

  return error
}
