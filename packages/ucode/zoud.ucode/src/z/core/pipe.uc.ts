/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type InferIn, type InferOut, type ZoudCore, ZoudCoreProto } from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { _check, _checks, _out, _parse } from './utils/symbols.uc.ts'

export const pipeName = 'pipe'
export const _from = Symbol('from')
export const _to = Symbol('to')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [pipeName]: ZoudPipe
  }
}

export interface ZoudPipe<A extends ZoudCore = ZoudCore, B extends ZoudCore = ZoudCore> extends ZoudCore<InferOut<B>, InferIn<A>> {
  readonly name: typeof pipeName

  [_from]: A
  [_to]: B
}

let prototype: ReturnType<typeof getPipeProto>

function getPipeProto() {
  return partialPrototypeOf<ZoudPipe>()(ZoudCoreProto)({
    [_check](ctx, failFast, depth) {
      ctx.takeFrom(this[_from][_parse](ctx.value, failFast, depth))

      if (ctx.success) {
        ctx.takeFrom(this[_to][_parse](ctx.value, failFast, depth))
      }
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function pipe<const A extends ZoudCore, B extends ZoudCore<unknown, InferOut<A>>>(
  input: A,
  output: B | ZoudCore<unknown, InferOut<A>>,
): ZoudPipe<A, B>
export function pipe(input: ZoudCore, output: ZoudCore): ZoudPipe {
  assert(isZoudType(input), invalidZoudTypeMsg(pipeName, 'from'))
  assert(isZoudType(output), invalidZoudTypeMsg(pipeName, 'to'))

  prototype ??= getPipeProto()

  return setPrototypeOf<ZoudPipe>()(prototype)({
    name: pipeName,

    [_from]: input,
    [_to]: output,
  })
}
