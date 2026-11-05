import { reallocArray } from 'ucode-loudash'
import type { Issue } from './issue.uc.ts'

function addIssue(this: Ctx, ...issues: Issue[]) {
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
}

function takeFrom(this: Ctx, from: Ctx) {
  if (from.success) {
    this.value = from.value
  } else {
    this.addIssue(...from.issues)
  }

  return this
}

export type Ctx<T = unknown> = {
  value: T
  success: boolean
  issues: Issue[]
  issuesCount: number
  addIssue<Self extends Ctx<T>>(this: Self, ...issues: Issue[]): Self
  takeFrom<Self extends Ctx<T>>(this: Self, from: Ctx): Self
}

export function createCtx<T>(arg: T): Ctx<T> {
  return {
    value: arg,
    success: true,
    issues: [] as Issue[],
    issuesCount: 0,
    addIssue,
    takeFrom,
  } as Ctx<T>
}
