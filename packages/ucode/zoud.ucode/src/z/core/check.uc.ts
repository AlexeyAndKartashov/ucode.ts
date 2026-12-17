/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isFunction, reallocArray } from 'loudash.ucode'
import { whenAlwaysTrue } from '../utils/whens.uc.ts'
import type { InferOut, ZoudCore } from './core.uc.ts'
import type { Ctx } from './utils/context.uc.ts'
import type { Issue } from './utils/issue.uc.ts'
import { _checks, _ctx, _hasWhenableChecks } from './utils/symbols.uc.ts'

/* @__NO_SIDE_EFFECTS__ */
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

export function addChecksToSchema<S extends ZoudCore>(s: S, ...checks: Array<ZoudCheck<InferOut<S>> | ZoudCheckFn<InferOut<S>>>): S {
  const checksLen = length(checks)
  if (checksLen) {
    s[_checks] ??= []

    const len = length(s[_checks])
    const newLen = len + checksLen

    reallocArray(s[_checks], newLen)

    let idx = len - 1
    for (const checkItem of checks) {
      idx++

      if (isFunction(checkItem)) {
        s[_checks][idx] = check(checkItem) as ZoudCheck
      } else {
        s[_checks][idx] = checkItem as ZoudCheck
        s[_hasWhenableChecks] ||= !!getCheckWhen(checkItem as ZoudCheck)
      }
    }
  }

  return s
}

export function handleChecks(schema: ZoudCore, ctx: Ctx, failFast: boolean, depth: number): void {
  const parseIsSuccess = ctx.success

  const checks = schema[_checks]
  if (!checks) return

  const checksLen = length(checks)
  if (!checksLen) return

  const payload: ZoudCheckCtx = {
    [_ctx]: ctx,
    // aborted: false,
    issues: ctx.issues,
    value: ctx.value,
    failFast,
    depth,
    addIssue: (...issues) => ctx.addIssue(...issues),
  }

  for (let idx = 0; idx < checksLen; idx++) {
    const check = checks[idx]
    if (!check) continue

    const when = getCheckWhen(check)
    if (!when || when(payload)) {
      payload.value = ctx.value

      getCheckFn(check)(payload)

      ctx.value = payload.value

      if (payload.aborted || (failFast && parseIsSuccess && !ctx.success)) {
        let hasFutherCatch = false

        for (let scanIdx = idx + 1; scanIdx < checksLen; scanIdx++) {
          if (isCheckCatch(checks[scanIdx])) {
            hasFutherCatch = true
            idx = scanIdx - 1
            break
          }
        }

        if (!hasFutherCatch) {
          break
        }
      }
    }
  }
}
