/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import {
  type InferIn,
  type InferOut,
  type ZoudCore,
  ZoudCoreProto,
  type ZoudCoreWrapper,
  _check,
  _optin,
  _optinExact,
  _optout,
  _parse,
  _schema,
} from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'

export const exactOptionalName = 'exactOptional'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [exactOptionalName]: ZoudExactOptional
  }
}

export interface ZoudExactOptional<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<S, InferOut<S>, InferIn<S>> {
  readonly name: typeof exactOptionalName

  [_optin]: false
  [_optout]: false
  [_optinExact]: true
}

let prototype: ReturnType<typeof getExactOptionalProto>

function getExactOptionalProto() {
  return partialPrototypeOf<ZoudExactOptional>()(
    ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optin | typeof _optout | typeof _optinExact>,
  )({
    [_optin]: false,
    [_optout]: false,
    [_optinExact]: true,

    [_check](ctx, failFast, depth) {
      ctx.takeFrom(this[_schema][_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return this[_schema]
    },
  })
}
export function exactOptional<const S extends ZoudCore>(schema: S): ZoudExactOptional<S>
/* @__NO_SIDE_EFFECTS__ */
export function exactOptional(schema: ZoudCore): ZoudExactOptional {
  assert(isZoudType(schema), invalidZoudTypeMsg(exactOptionalName))

  prototype ??= getExactOptionalProto()

  return setPrototypeOf<ZoudExactOptional>()(prototype)({
    name: exactOptionalName,
    [_schema]: schema,
  })
}
