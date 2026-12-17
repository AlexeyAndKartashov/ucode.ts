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
  _crossClonesState,
  type _default,
  _nullable,
  _optin,
  _optout,
  _out,
  _parse,
  type _prefault,
  _propValues,
  _schema,
  _values,
} from './core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'

const readonlyName = 'readonly'
const _readonly: unique symbol = Symbol('readonly')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [readonlyName]: ZoudReadonly
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type BuiltIn = (((...args: any[]) => any) | (new (...args: any[]) => any)) | Error | Promise<unknown> | RegExp
type MakeReadonly<T> =
  T extends [infer Head, ...infer Tail] ? readonly [Head, ...Tail]
  : T extends Array<infer V> ? ReadonlyArray<V>
  : T extends BuiltIn ? T
  : Readonly<T>

export interface ZoudReadonly<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<
  S,
  MakeReadonly<InferOut<S>>,
  MakeReadonly<InferIn<S>>
> {
  readonly name: typeof readonlyName

  [_readonly]: true
}

let prototype: ReturnType<typeof getReadonlyProto>

function getReadonlyProto() {
  return partialPrototypeOf<ZoudReadonly>()(ZoudCoreProto)({
    [_readonly]: true,

    [_check](ctx, failFast, depth) {
      ctx.takeFrom(this[_schema][_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return this[_schema]
    },
  })
}

export function readonly<const S extends ZoudCore>(schema: S): ZoudReadonly<S>
/* @__NO_SIDE_EFFECTS__ */
export function readonly(schema: ZoudCore): ZoudReadonly {
  assert(isZoudType(schema), invalidZoudTypeMsg(readonlyName))

  prototype ??= getReadonlyProto()

  return setPrototypeOf<ZoudReadonly>()(prototype)({
    name: readonlyName,
    [_schema]: schema,
  })
}
