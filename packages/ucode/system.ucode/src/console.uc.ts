/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { includes, isString, preallocArray } from 'loudash.ucode'

function consoleArgs(args: unknown[]): unknown[] {
  if (!length(args)) return ['\n']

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
    // newArgs[idx++] = isString(arg) ? arg : JSON.stringify(arg, null, 0)
    newArgs[idx++] = idx !== newLen ? ' ' : '\n'
  }

  return newArgs
}

export const log = (...args: unknown[]): number => print(...consoleArgs(args))
export const info = (...args: unknown[]): number => print(...consoleArgs(args))
export const debug = (...args: unknown[]): number => print(...consoleArgs(args))

const logWarn = (...args: unknown[]): number => warn(...consoleArgs(args))
export { logWarn as warn }
export const error = (...args: unknown[]): number => warn(...consoleArgs(args))

const timers: Record<string, NonNullable<ReturnType<typeof clock>>> = {}

const DefLabel = 'default'
const now = () => clock(true) ?? clock() ?? die('Clock unavailable')

export function time(label?: string | null | undefined): void {
  const l = label ?? DefLabel
  if (timers[l]) {
    logWarn(`Timer ${label} already exists`)
  }

  timers[l] = now()
}

function printTimer(label: string, extraArgs: unknown[], remove: boolean): void {
  const timer = timers[label]
  if (!timer) {
    logWarn(`Timer '${label}' does not exist`)
    return
  }

  const stop = now()
  if (remove) delete timers[label]

  const diffMs = (stop[0] - timer[0]) * 1000 + (stop[1] - timer[1]) / 1000000
  log(`${label}:`, sprintf('%.3f ms', diffMs), ...extraArgs)
}

export const timeLog = (label?: string | null, ...args: unknown[]): void => printTimer(label ?? DefLabel, args, false)

export const timeEnd = (label?: string | null): void => printTimer(label ?? DefLabel, [], true)
