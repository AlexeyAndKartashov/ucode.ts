/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import type { ObjectMethods } from 'loudash.ucode/types'
import { reallocArray, setPrototypeOf } from 'loudash.ucode'
import type { Issue } from './issue.uc.ts'

export type Ctx<T = unknown> = {
  value: T
  success: boolean
  issues: Issue[]
  issuesCount: number
  addIssue<Self extends Ctx<T>>(this: Self, ...issues: Issue[]): Self
  takeFrom<Self extends Ctx<T>>(this: Self, from: Ctx): Self
}

function getProto<const P extends Ctx>(p: ObjectMethods<P>) {
  return p
}

const CtxProto = getProto({
  addIssue(...issues: Issue[]) {
    const len = length(issues)
    if (len) {
      this.success = false
      const oldLen = this.issuesCount
      const newLen = oldLen + len
      reallocArray(this.issues, newLen)

      for (let idx = 0; idx < len; idx++) {
        this.issues[idx + oldLen] = issues[idx]!
      }
      this.issuesCount = newLen
    }

    return this
  },

  takeFrom(from: Ctx) {
    if (from.success) {
      this.value = from.value
    } else {
      this.addIssue(...from.issues)
    }

    return this
  },
})

export function createCtx<T>(arg: T): Ctx<T> {
  return setPrototypeOf<Ctx<T>>()(CtxProto)({
    value: arg,
    success: true,
    issues: [] as Issue[],
    issuesCount: 0,
  })
}

export function resetCtx<T>(ctx: Ctx<T>, arg: T): Ctx<T> {
  ctx.value = arg
  ctx.success = true
  ctx.issuesCount = 0
  splice(ctx.issues, 0)

  return ctx
}
