/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type ZoudCheck, type ZoudCheckWhen, createCheck } from './check.uc.ts'
import { type Issue, createIssue } from './utils/issue.uc.ts'

export type ZoudRefineFn<T> = (value: T) => boolean
export type ZoudRefineParams = {
  code?: Issue['code']
  path?: Issue['path']
  abort?: boolean
  when?: ZoudCheckWhen
}

/* @__NO_SIDE_EFFECTS__ */
export function refine<T>(fn: ZoudRefineFn<T>, params?: ZoudRefineParams | null | undefined): ZoudCheck<T> {
  const code = params?.code ?? 'CUSTOM'
  const { abort, path, when } = params ?? {}

  return createCheck((ctx) => {
    if (!fn(ctx.value)) {
      ctx.addIssue(createIssue(code, { input: ctx.value, path }))
      ctx.aborted = abort
    }
  }, when)
}
