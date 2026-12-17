/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TUnknownObject } from 'loudash.ucode/types'
import { isPlainObject } from 'loudash.ucode'
import type { ZoudCheck } from './core/check.uc.ts'
import { type InferOut, type ZoudCore, _parse } from './core/core.uc.ts'
import { superRefine } from './core/superRefine.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'
import { object } from './objects/object.uc.ts'
import { whenIsArray, whenIsPlainObject } from './utils/whens.uc.ts'

/* @__NO_SIDE_EFFECTS__ */
export function property<P extends PropertyKey, S extends ZoudCore>(prop: P, schema: S): ZoudCheck<{ [K in P]: InferOut<S> }> {
  assert(isZoudType(schema), invalidZoudTypeMsg('property', prop))

  return superRefine(
    (value, ctx) => {
      const res = object({ [prop]: schema })[_parse](value, ctx.failFast, ctx.depth)

      if (!res.success) {
        ctx.addIssue(...res.issues)
      } else if (
        // not for arrays
        isPlainObject(value) &&
        prop in value &&
        res.value !== value[prop]
      ) {
        ;(value as TUnknownObject)[prop] = (res.value as TUnknownObject)[prop]
      }
    },
    { when: (ctx) => whenIsArray(ctx) || whenIsPlainObject(ctx) },
  )
}
