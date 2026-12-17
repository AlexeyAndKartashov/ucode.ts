/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { assertIs, includes, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type GetterGet, getterGet } from '../utils/getter.uc.ts'
import { type InferIn, type InferOut, type ZoudCore, ZoudCoreProto, type ZoudCoreWrapper } from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { UNDEFINED } from './utils/consts.uc.ts'
import {
  _check,
  _crossClonesState,
  _default,
  _nullable,
  _optin,
  _optinExact,
  _optout,
  _out,
  _parse,
  _prefault,
  _schema,
  _values,
} from './utils/symbols.uc.ts'

export const optionalName = 'optional'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [optionalName]: ZoudOptional
  }
}

export interface ZoudOptional<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<
  S,
  InferOut<S> | (undefined extends GetterGet<S[typeof _default]> | GetterGet<S[typeof _prefault]> ? undefined : never),
  InferIn<S> | undefined
> {
  readonly name: typeof optionalName

  [_optin]: true
  [_optout]: true
  [_optinExact]: false
}

let prototype: ReturnType<typeof getOptionalProto>

function getOptionalProto() {
  return partialPrototypeOf<ZoudOptional>()(
    ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optin | typeof _optout | typeof _optinExact>,
  )({
    [_optin]: true,
    [_optout]: true,
    [_optinExact]: false,

    [_values]() {
      assertIs<ZoudOptional>(this)

      this[_crossClonesState] ??= {}

      if (!('values' in this[_crossClonesState])) {
        const vals = getterGet(this[_schema][_values], this[_schema])
        if (vals && !includes(vals, UNDEFINED)) {
          push(vals, UNDEFINED)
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

export function optional<const S extends ZoudCore>(schema: S): ZoudOptional<S>
/* @__NO_SIDE_EFFECTS__ */
export function optional(schema: ZoudCore): ZoudOptional {
  assert(isZoudType(schema), invalidZoudTypeMsg(optionalName))

  prototype ??= getOptionalProto()

  return setPrototypeOf<ZoudOptional>()(prototype)({
    name: optionalName,
    [_schema]: schema,
  })
}
