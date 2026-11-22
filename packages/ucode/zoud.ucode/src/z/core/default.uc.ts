/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import type { MaybeGetter } from '../utils/getter.uc.ts'
import { type ZoudCore, ZoudCoreProto } from './core.uc.ts'
import { type InferIn, type InferOut, type ZoudCoreWrapper, type _nullable, _prefault } from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { UNDEFINED } from './utils/consts.uc.ts'
import { _check, _ctx, _default, _optin, _optinExact, _optout, _out, _parse, _schema } from './utils/symbols.uc.ts'

const defaultName = 'default'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [defaultName]: ZoudDefault
  }
}

export interface ZoudDefault<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<
  S,
  Exclude<InferOut<S>, undefined>,
  InferIn<S> | undefined
> {
  readonly name: typeof defaultName

  [_optin]: true
  [_optout]: false
  [_default]: MaybeGetter<Exclude<InferOut<S>, undefined>>
  [_prefault]: undefined
  [_optinExact]: false
}

let prototype: ReturnType<typeof getDefaultProto>

function getDefaultProto() {
  return partialPrototypeOf<ZoudDefault>()(
    ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optinExact | typeof _optin | typeof _optout | typeof _prefault>,
  )({
    [_optin]: true,
    [_optout]: false,
    [_optinExact]: false,
    [_prefault]: UNDEFINED,

    [_check](ctx, failFast, depth) {
      ctx.takeFrom(this[_schema][_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return this[_schema]
    },
  })
}

export function defaultSchema<S extends ZoudCore, R extends ZoudDefault<S>>(schema: S, val: MaybeGetter<InferOut<S>>): R
export function defaultSchema(schema: ZoudCore, val: unknown): ZoudDefault {
  assert(isZoudType(schema), invalidZoudTypeMsg(defaultName))

  prototype ??= getDefaultProto()

  return setPrototypeOf<ZoudDefault>()(prototype)({
    name: defaultName,

    [_schema]: schema,
    [_default]: val,
  })
}
