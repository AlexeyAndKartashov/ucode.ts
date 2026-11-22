/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isFunction, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import type { MaybeGetter } from '../utils/getter.uc.ts'
import { addChecksToSchema, createCheck } from './check.uc.ts'
import { type InferIn, type InferOut, type ZoudCore, ZoudCoreProto, type ZoudCoreWrapper } from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { resetCtx } from './utils/context.uc.ts'
import { _check, _checks, _ctx, _out, _parse, _schema } from './utils/symbols.uc.ts'

export const catchName = 'catch'
export const _value: unique symbol = Symbol('value')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [catchName]: ZoudCatch
  }
}

export interface ZoudCatch<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<S, InferOut<S>, InferIn<S>> {
  name: typeof catchName

  [_value]: MaybeGetter<InferOut<S>>
}

let prototype: ReturnType<typeof getCatchProto>

function getCatchProto() {
  return partialPrototypeOf<ZoudCatch>()(ZoudCoreProto)({
    [_check](ctx, failFast, depth) {
      ctx.takeFrom(this[_schema][_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return this[_schema]
    },
  })
}

function _catchSchema<S extends ZoudCore>(schema: S, val: MaybeGetter<InferOut<S>>): ZoudCatch<S>
function _catchSchema(schema: ZoudCore, val: unknown): ZoudCatch {
  assert(isZoudType(schema), invalidZoudTypeMsg(catchName))

  prototype ??= getCatchProto()

  const s = setPrototypeOf<ZoudCatch>()(prototype)({
    name: catchName,
    [_schema]: schema,
    [_value]: val,
  })

  return addChecksToSchema(
    s,
    createCheck((ctx) => {
      if (length(ctx.issues)) {
        ctx.value = isFunction(val) ? val(ctx) : val
        ctx.aborted = false
        resetCtx(ctx[_ctx], ctx.value)
      }
    }, true),
  )
}

export const catchSchema: typeof _catchSchema = _catchSchema
