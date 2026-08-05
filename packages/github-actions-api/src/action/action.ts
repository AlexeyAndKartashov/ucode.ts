import * as core from '../core.ts'

const isActionPostKey = '__isActionPost__'

export const IS_ACTION_POST: boolean = core.getState(isActionPostKey) === 'true'
!IS_ACTION_POST && core.saveState(isActionPostKey, 'true')

type Json = string | number | boolean | { [k: string]: Json } | readonly Json[]
type MaybePromise<T> = T | Promise<T>

type ActionFn = () => MaybePromise<Json | void>
type PostActionFn = () => MaybePromise<void>

export function action<A extends ActionFn, PA extends PostActionFn>(
  actionFn: A,
  postFn?: PA,
): ReturnType<A> extends Promise<any> ? Promise<void>
: ReturnType<PA> extends Promise<any> ? Promise<void>
: void
export function action(actionFn: ActionFn, postFn?: PostActionFn): MaybePromise<void> {
  if (!IS_ACTION_POST) {
    const errMsgPrefix = 'Unhandled error:'

    try {
      const result = actionFn()

      // prettier-ignore
      return isThenable(result)
        ? result.then(onSuccess, (err) => onError(err, errMsgPrefix))
        : onSuccess(result)
    } catch (err) {
      return onError(err, errMsgPrefix)
    }
  } else if (postFn) {
    const isPostCleanupDoneKey = 'isPostCleanupDone'
    const alreadyRunInState = !!core.getState(isPostCleanupDoneKey)

    if (alreadyRunInState) {
      core.debug('Post action skipped: already executed in a previous process.')
      return
    }

    const errMsgPrefix = 'Post cleanup failed:'

    try {
      const result = postFn()

      // prettier-ignore
      return isThenable(result)
        ? result.then(() => core.saveState(isPostCleanupDoneKey, 'true'), err => onError(err, errMsgPrefix))
        : core.saveState(isPostCleanupDoneKey, 'true')
    } catch (err) {
      return onError(err, errMsgPrefix)
    }
  }
}

function onSuccess(result: Json | void): void {
  if (typeof result !== 'undefined') {
    const output = typeof result === 'string' ? result : JSON.stringify(result)
    core.setOutput('result', output)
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
