import { JSON, includes, isString, preallocArray } from 'ucode-loudash'

function consoleArgs(args: unknown[]): unknown[] {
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
    // newArgs[idx++] = isString(arg) ? arg : sprintf('%.J', arg)
    newArgs[idx++] = isString(arg) ? arg : JSON.stringify(arg, null, 0)
    newArgs[idx++] = idx !== newLen ? ' ' : '\n'
  }

  return newArgs
}

export const console = {
  log: (...args: unknown[]): number => print(...consoleArgs(args)),
  info: (...args: unknown[]): number => print(...consoleArgs(args)),
  debug: (...args: unknown[]): number => print(...consoleArgs(args)),

  warn: (...args: unknown[]): number => warn(...consoleArgs(args)),
  error: (...args: unknown[]): number => warn(...consoleArgs(args)),
}
