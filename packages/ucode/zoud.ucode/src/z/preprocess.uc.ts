/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type InferIn, type InferOut, type ZoudCore, ZoudCoreProto, _check, _parse } from './core/core.uc.ts'
import { pipe } from './core/pipe.uc.ts'
import { type TransformFn, type ZoudTransform, transform } from './core/transform.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'

const preprocessName = 'preprocess'
export const _transformFn = Symbol('transformFn')
export const _target = Symbol('target')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [preprocessName]: ZoudPreprocess
  }
}

export interface ZoudPreprocess<T extends ZoudCore = ZoudCore, I = unknown> extends ZoudCore<
  InferOut<T>,
  InferIn<ZoudTransform<unknown, I>>
> {
  readonly name: typeof preprocessName

  [_transformFn]: TransformFn<unknown, I>
  [_target]: T
}

let prototype: ReturnType<typeof getPreprocessProto>

function getPreprocessProto() {
  return partialPrototypeOf<ZoudPreprocess>()(ZoudCoreProto)({
    [_check](ctx, failFast, depth) {
      ctx.takeFrom(pipe(transform(this[_transformFn]), this[_target])[_parse](ctx, failFast, depth))
    },
  })
}

export function preprocess<T extends ZoudCore, O, I = unknown>(fn: TransformFn<I, O>, schema: T): ZoudPreprocess<T, I>
/* @__NO_SIDE_EFFECTS__ */
export function preprocess(fn: TransformFn, schema: ZoudCore): ZoudPreprocess {
  assert(isZoudType(schema), invalidZoudTypeMsg(preprocessName, 'schema'))

  prototype ??= getPreprocessProto()

  return setPrototypeOf<ZoudPreprocess>()(prototype)({
    name: preprocessName,

    [_transformFn]: fn,
    [_target]: schema,
  })
}
