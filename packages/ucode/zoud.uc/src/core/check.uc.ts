import type { Ctx } from './utils/context.uc.ts'
import type { Issue } from './utils/issue.uc.ts'
import type { _ctx } from './utils/symbols.uc.ts'
import { whenAlwaysTrue } from './utils/whens.uc.ts'

export function check<T>(fn: ZoudCheckFn<T>): ZoudCheck<T> {
  return createCheck(fn)
}

const _checker: unique symbol = Symbol('_checker')
const _when: unique symbol = Symbol('_when')
const _isCatch: unique symbol = Symbol('_isCatch')

export function createCheck<T>(fn: ZoudCheckFn<T>, when?: ZoudCheckWhen | true | null | undefined): ZoudCheck<T> {
  return {
    [_checker]: fn,
    [_when]: when === true ? whenAlwaysTrue : when,
    [_isCatch]: when === true ? true : null,
  }
}

export type ZoudCheck<T = unknown> = {
  [_checker]: ZoudCheckFn<T>
  [_when]?: ZoudCheckWhen | null
  [_isCatch]: true | null
}

export type ZoudCheckFn<T> = (ctx: ZoudCheckCtx<T>) => void
export type ZoudCheckWhen = (ctx: ZoudCheckCtx<unknown>) => boolean

export type ZoudCheckCtx<T = unknown> = {
  aborted?: boolean
  issues: Issue[]
  value: T
  failFast: boolean
  depth: number
  addIssue: (...issues: Issue[]) => void
  [_ctx]: Ctx<T>
}

export function getCheckFn<C extends ZoudCheck<unknown>>(checker: C): C[typeof _checker] {
  return checker[_checker]
}
export function getCheckWhen<C extends ZoudCheck<unknown>>(checker: C): C[typeof _when] {
  return checker[_when]
}
export function isCheckCatch<C extends ZoudCheck<unknown>>(checker: C | null | undefined): boolean {
  return !!checker?.[_isCatch]
}
