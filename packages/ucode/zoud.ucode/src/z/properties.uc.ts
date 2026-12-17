/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { assign, isPlainObject } from 'loudash.ucode'
import type { ZoudCheck } from './core/check.uc.ts'
import { type InferOut, _parse } from './core/core.uc.ts'
import { superRefine } from './core/superRefine.uc.ts'
import { type ObjectShape, object } from './objects/object.uc.ts'
import { whenIsArray, whenIsPlainObject } from './utils/whens.uc.ts'

/* @__NO_SIDE_EFFECTS__ */
export function properties<S extends ObjectShape>(shape: S): ZoudCheck<InferOut<S>> {
  const schema = object(shape)

  return superRefine(
    (value, ctx) => {
      const res = schema[_parse](value, ctx.failFast, ctx.depth)

      if (!res.success) {
        ctx.addIssue(...res.issues)
      } else if (isPlainObject(value)) {
        // not for arrays
        assign(value, res.value as object)
      }
    },
    { when: (ctx) => whenIsArray(ctx) || whenIsPlainObject(ctx) },
  )
}
