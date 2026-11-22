/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import * as core from '../core.ts'

const IS_POST_KEY = '__IS_ACTION_POST__'
const STATE_KEY = '__ACTION_STATE__'

export const IS_POST: boolean = core.getState(IS_POST_KEY) === 'true'
!IS_POST && core.saveState(IS_POST_KEY, 'true')

type Json = string | number | boolean | { [k: string | number]: Json } | readonly Json[]
type MaybePromise<T> = T | Promise<T>

type MainFn = (arg: { setResult: typeof setResult }) => MaybePromise<unknown>
type PostFn<S = void> = (state: S) => MaybePromise<void>

export function action<M extends MainFn, const State extends Awaited<ReturnType<M>>, P extends PostFn<State>>(
  mainFn: M,
  postFn?: P,
): ReturnType<M> extends Promise<unknown> ? Promise<void>
: ReturnType<P> extends Promise<unknown> ? Promise<void>
: void
export function action(mainFn: MainFn, postFn?: PostFn): MaybePromise<void> {
  if (!IS_POST) {
    const errMsgPrefix = 'Unhandled error:'

    try {
      const result = mainFn({ setResult })

      // prettier-ignore
      return isThenable(result)
        ? result.then(savePostActionState, (err) => onError(err, errMsgPrefix))
        : savePostActionState(result)
    } catch (err) {
      return onError(err, errMsgPrefix)
    }
  } else if (postFn) {
    const isPostCleanupDoneKey = 'isPostCleanupDone'
    const alreadyRunInState = core.getState(isPostCleanupDoneKey) === 'true'

    if (alreadyRunInState) {
      core.debug('Post action skipped: already executed in a previous process.')
      return
    }

    const errMsgPrefix = 'Post cleanup failed:'

    try {
      const result = postFn(loadPostActionState())

      // prettier-ignore
      return isThenable(result)
        ? result.then(() => core.saveState(isPostCleanupDoneKey, 'true'), err => onError(err, errMsgPrefix))
        : core.saveState(isPostCleanupDoneKey, 'true')
    } catch (err) {
      return onError(err, errMsgPrefix)
    }
  }
}

function setResult(result: Record<string, Json>): void
function setResult(key: string, value: Json): void
function setResult(arg1: Record<string, Json> | string, arg2?: Json): void {
  // prettier-ignore
  const result = typeof arg1 === 'string' && typeof arg2 !== 'undefined'
    ? { [arg1] : arg2 }
    : arg1 && typeof arg1 === 'object' && !Array.isArray(arg1)
      ? arg1
      : {}

  for (const [key, val] of Object.entries(result)) {
    core.setOutput(key, val)
  }
}

function savePostActionState(state: unknown): void {
  if (typeof state !== 'undefined') {
    core.saveState(STATE_KEY, JSON.stringify(state))
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function loadPostActionState(): any {
  const rawState = core.getState(STATE_KEY)
  if (!rawState) return

  try {
    return JSON.parse(rawState)
  } catch (err) {
    core.warning(err instanceof Error ? err : `${err}`)
  }
}

function onError(err: unknown, messagePrefix: string): void {
  const msg = err instanceof Error ? err.message : String(err)
  core.setFailed(`${messagePrefix} ${msg}`.trim())

  if (err instanceof Error && err.stack) {
    core.debug(err.stack)
  }
}

function isThenable<T>(arg: MaybePromise<T>): arg is Promise<T> {
  return arg && typeof arg === 'object' && 'then' in arg && typeof arg.then === 'function'
}
