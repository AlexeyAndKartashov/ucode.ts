/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { assertIs, isNotUndefined, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { getterGet } from '../utils/getter.uc.ts'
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

export const nonOptionalName = 'nonoptional'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [nonOptionalName]: ZoudNonOptional
  }
}

export interface ZoudNonOptional<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<
  S,
  Exclude<InferOut<S>, undefined>,
  Exclude<InferIn<S>, undefined>
> {
  readonly name: typeof nonOptionalName

  [_optin]: false
  [_optinExact]: false
  [_optout]: false
  [_default]: undefined
  [_prefault]: undefined
}

let prototype: ReturnType<typeof getNonOptionalProto>

function getNonOptionalProto() {
  return partialPrototypeOf<ZoudNonOptional>()(
    ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optinExact | typeof _optin | typeof _optout | typeof _default | typeof _prefault>,
  )({
    [_optinExact]: false,
    [_optin]: false,
    [_optout]: false,
    [_default]: UNDEFINED,
    [_prefault]: UNDEFINED,

    [_values]() {
      assertIs<ZoudNonOptional>(this)
      this[_crossClonesState] ??= {}

      if (!('values' in this[_crossClonesState])) {
        const vals = getterGet(this[_schema][_values], this[_schema])
        this[_crossClonesState].values = vals ? filter(vals, isNotUndefined) : null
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

export function nonoptional<const S extends ZoudCore>(schema: S): ZoudNonOptional<S>
/* @__NO_SIDE_EFFECTS__ */
export function nonoptional(schema: ZoudCore): ZoudNonOptional {
  assert(isZoudType(schema), invalidZoudTypeMsg(nonOptionalName))

  prototype ??= getNonOptionalProto()

  return setPrototypeOf<ZoudNonOptional>()(prototype)({
    name: nonOptionalName,

    [_schema]: schema,
  })
}
