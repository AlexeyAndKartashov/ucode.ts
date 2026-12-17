/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type ZoudCheck, createCheck } from './check.uc.ts'

export type ZoudOverwriteFn<T> = (arg: T) => T

/* @__NO_SIDE_EFFECTS__ */
export function overwrite<T>(fn: ZoudOverwriteFn<T>): ZoudCheck<T> {
  return createCheck((ctx) => {
    ctx.value = fn(ctx.value)
  })
}
