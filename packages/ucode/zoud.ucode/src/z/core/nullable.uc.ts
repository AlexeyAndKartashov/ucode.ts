/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { assertIs, includes, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { getterGet } from '../utils/getter.uc.ts'
import { type InferIn, type InferOut, type ZoudCore, ZoudCoreProto, type ZoudCoreWrapper } from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { _check, _crossClonesState, _default, _nullable, _optout, _out, _parse, _prefault, _schema, _values } from './utils/symbols.uc.ts'

export const nullableName = 'nullable'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [nullableName]: ZoudNullable
  }
}

export interface ZoudNullable<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<S, InferOut<S> | null, InferIn<S> | null> {
  readonly name: typeof nullableName

  [_nullable]: true
}

let prototype: ReturnType<typeof getNullableProto>

function getNullableProto() {
  return partialPrototypeOf<ZoudNullable>()(ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _nullable>)({
    [_nullable]: true,

    [_values]() {
      assertIs<ZoudNullable>(this)

      this[_crossClonesState] ??= {}

      if (!('values' in this[_crossClonesState])) {
        const vals = getterGet(this[_schema][_values], this[_schema])
        if (vals && !includes(vals, null)) {
          push(vals, null)
        }

        this[_crossClonesState].values = vals
      }

      return this[_crossClonesState].values ?? null
    },

    [_check](ctx, failFast, depth) {
      ctx.takeFrom(this[_schema][_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return this[_schema]
    },
  })
}

export function nullable<const S extends ZoudCore>(schema: S): ZoudNullable<S>
/* @__NO_SIDE_EFFECTS__ */
export function nullable(schema: ZoudCore): ZoudNullable {
  assert(isZoudType(schema), invalidZoudTypeMsg(nullableName))

  prototype ??= getNullableProto()

  return setPrototypeOf<ZoudNullable>()(prototype)({
    name: nullableName,
    [_schema]: schema,
  })
}
