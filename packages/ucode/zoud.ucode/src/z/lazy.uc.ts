/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { assertIs, isFunction, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import {
  type InferIn,
  type InferOut,
  type ZoudCore,
  ZoudCoreProto,
  type ZoudCoreWrapper,
  _check,
  _getSchema,
  _parse,
  _schema,
  _values,
} from './core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'
import { type Getter, getterGet } from './utils/getter.uc.ts'

const lazyName = 'lazy'
const _getter = Symbol('_getter')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [lazyName]: ZoudLazy
  }
}

export interface ZoudLazy<S extends ZoudCore = ZoudCore> extends Omit<
  ZoudCoreWrapper<S, InferOut<S>, InferIn<S>>,
  typeof _schema | 'unwrap'
> {
  readonly name: typeof lazyName

  [_getter]: Getter<S>
  [_schema]?: S
  unwrap<Self extends ZoudLazy>(this: Self): S
}

let prototype: ReturnType<typeof getLazyProto>

function getLazyProto() {
  return partialPrototypeOf<ZoudLazy>()(ZoudCoreProto)({
    [_getSchema]() {
      assertIs<ZoudLazy>(this)
      return this.unwrap()
    },

    [_check](ctx, failFast, depth) {
      assertIs<ZoudLazy>(this)
      ctx.takeFrom(this.unwrap()[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      assertIs<ZoudLazy>(this)

      if (!this[_schema]) {
        this[_schema] = getterGet(this[_getter], this)
        assert(isZoudType(this[_schema]), invalidZoudTypeMsg(lazyName))
      }

      return this[_schema]
    },
  })
}

export function lazy<S extends ZoudCore>(getter: () => S): ZoudLazy<S>
/* @__NO_SIDE_EFFECTS__ */
export function lazy(getter: () => ZoudCore): ZoudLazy {
  assert(isFunction(getter), 'Expected function in "lazy" argument')

  prototype ??= getLazyProto()

  return setPrototypeOf<ZoudLazy>()(prototype)({
    name: lazyName,

    [_getter]: getter,
  })
}
