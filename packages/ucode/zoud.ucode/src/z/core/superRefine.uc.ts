/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type ZoudCheck, type ZoudCheckCtx, type ZoudCheckWhen, createCheck } from './check.uc.ts'

export type ZoudSuperRefineFn<T> = (value: T, ctx: ZoudCheckCtx<T>) => void
export type ZoudSuperRefineParams = {
  when?: ZoudCheckWhen
}

/* @__NO_SIDE_EFFECTS__ */
export function superRefine<T>(fn: ZoudSuperRefineFn<T>, params?: ZoudSuperRefineParams | null | undefined): ZoudCheck<T> {
  return createCheck((ctx) => {
    fn(ctx.value, ctx)
  }, params?.when)
}
