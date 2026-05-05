import { includes, isString, preallocArray } from 'ucode-lib-loudash'

function prepareArgs(args: unknown[]): unknown[] {
  const [firstArg, ...rest] = args

  if (isString(firstArg) && length(rest) && includes(firstArg, '%')) {
    const res = sprintf(firstArg, ...rest)
    if (res !== firstArg) {
      return [res, '\n']
    }
  }

  const len = length(args)
  const newLen = len * 2
  const newArgs = preallocArray(newLen)

  let idx = 0
  for (const arg of args) {
    newArgs[idx++] = isString(arg) ? arg : sprintf('%.J', arg)
    newArgs[idx++] = idx !== newLen ? ' ' : '\n'
  }

  return newArgs
}

export const console = {
  log: (...args: unknown[]): number => print(...prepareArgs(args)),
  info: (...args: unknown[]): number => print(...prepareArgs(args)),
  debug: (...args: unknown[]): number => print(...prepareArgs(args)),

  warn: (...args: unknown[]): number => warn(...prepareArgs(args)),
  error: (...args: unknown[]): number => warn(...prepareArgs(args)),
}
