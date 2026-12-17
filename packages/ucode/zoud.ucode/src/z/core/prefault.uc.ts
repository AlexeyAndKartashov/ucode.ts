/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import type { MaybeGetter } from '../utils/getter.uc.ts'
import { type ZoudCore, ZoudCoreProto } from './core.uc.ts'
import { type InferIn, type InferOut, type ZoudCoreWrapper, _default } from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { UNDEFINED } from './utils/consts.uc.ts'
import { _check, _optin, _optinExact, _optout, _parse, _prefault, _schema } from './utils/symbols.uc.ts'

const prefaultName = 'prefault'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [prefaultName]: ZoudPrefault
  }
}

export interface ZoudPrefault<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<
  S,
  Exclude<InferOut<S>, undefined>,
  InferIn<S> | undefined
> {
  readonly name: typeof prefaultName

  [_optin]: true
  [_optout]: false
  [_optinExact]: false
  [_default]: undefined
  [_prefault]: MaybeGetter<Exclude<InferIn<S>, undefined>>
}

let prototype: ReturnType<typeof getPrefaultProto>

function getPrefaultProto() {
  return partialPrototypeOf<ZoudPrefault>()(
    ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optinExact | typeof _optin | typeof _optout | typeof _default>,
  )({
    [_optin]: true,
    [_optout]: false,
    [_optinExact]: false,
    [_default]: UNDEFINED,

    [_check](ctx, failFast, depth) {
      ctx.takeFrom(this[_schema][_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return this[_schema]
    },
  })
}

export function prefault<S extends ZoudCore>(schema: S, val: MaybeGetter<InferIn<S>>): ZoudPrefault<S>
/* @__NO_SIDE_EFFECTS__ */
export function prefault(schema: ZoudCore, val: unknown): ZoudCore {
  assert(isZoudType(schema), invalidZoudTypeMsg(prefaultName))

  prototype ??= getPrefaultProto()

  return setPrototypeOf<ZoudPrefault>()(prototype)({
    name: prefaultName,

    [_schema]: schema,
    [_prefault]: val,
  })
}
