/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCheckCtx, addChecksToSchema, createCheck } from './check.uc.ts'
import { type ZoudCore, ZoudCoreProto } from './core.uc.ts'
import { NEVER } from './utils/consts.uc.ts'
import { _check, _checks, _out } from './utils/symbols.uc.ts'

export const transformName = 'transform'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [transformName]: ZoudTransform
  }
}

export interface ZoudTransform<O = unknown, I = unknown> extends ZoudCore<O, I> {
  readonly name: typeof transformName
}

export type TransformFn<I = unknown, O = I> = (input: I, payload: ZoudCheckCtx<NoInfer<I>>) => O

let prototype: ReturnType<typeof getTransformProto>

function getTransformProto() {
  return partialPrototypeOf<ZoudTransform>()(ZoudCoreProto)({
    [_check]() {},
  })
}

export function transform<I = unknown, O = I>(transformFn: TransformFn<I, O>): ZoudTransform<O, I>
/* @__NO_SIDE_EFFECTS__ */
export function transform(transformFn: TransformFn): ZoudTransform {
  prototype ??= getTransformProto()

  return addChecksToSchema(
    setPrototypeOf<ZoudTransform>()(prototype)({
      name: transformName,
    }),
    createCheck((ctx) => {
      const issuesLen = length(ctx.issues)
      const value = transformFn(ctx.value, ctx)

      if (value === NEVER) {
        assert(
          issuesLen !== length(ctx.issues),
          'Transform function returned z.NEVER but forgot to generate a validation issue via ctx.addIssue()',
        )
        ctx.value = null
      }

      ctx.value = value
    }),
  )
}
