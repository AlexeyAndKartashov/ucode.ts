/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { IsAny, IsEqual } from 'loudash.ucode/types'
import type { Infer, ZoudCore } from './core/core.uc.ts'
import type { ZoudObject } from './objects/object.uc.ts'

type ToZoudMismatch<T, S extends ZoudCore> = {
  'types do not match': {
    expected: T
    received: Infer<S>
  }
}
type ToZoudKeyMismatch<Expected, Received> = ZoudCore & {
  'types do not match': {
    expected: Expected
    received: Received
  }
}

declare const _toZoudDummy: unique symbol

type ToZoudNormalize<T> =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [T] extends [(...args: any[]) => any] ? T
  : [T] extends [object] ? { [K in keyof T]: ToZoudNormalize<T[K]> }
  : T | typeof _toZoudDummy

type ToZoudEqual<Output, T> =
  IsEqual<Output, T> extends true ? true
  : IsAny<Output> extends true ? false
  : IsAny<T> extends true ? false
  : IsEqual<ToZoudNormalize<Output>, ToZoudNormalize<T>>

// prettier-ignore
type ToZoudShape<Shape, T> = {
  [K in keyof Shape]:
    Shape[K] extends ZoudCore
      ? K extends keyof T
        ? ToZoudEqual<Infer<Shape[K]>, T[K]> extends true
          ? Shape[K]
          : ToZoudKeyMismatch<T[K], Infer<Shape[K]>>
        : ToZoudKeyMismatch<never, Infer<Shape[K]>>
      : Shape[K]
} & {
  [K in Exclude<keyof T, keyof Shape>]: ToZoudKeyMismatch<T[K], never>
}

type ToZoudExpand<X> = {
  [K in keyof X]: X[K]
} & {}

// prettier-ignore
type ToZoudTarget<S extends ZoudCore, T> =
  S extends ZoudObject<infer Shape, infer Config>
    ? T extends object
      ? IsEqual<ToZoudExpand<ToZoudShape<Shape, T>>, ToZoudExpand<Shape>> extends true
        ? S & ToZoudMismatch<T, S>
        : ZoudObject<ToZoudExpand<ToZoudShape<Shape, T>>, Config>
      : S & ToZoudMismatch<T, S>
    : S & ToZoudMismatch<T, S>

/* @__NO_SIDE_EFFECTS__ */
export function toZoud<T>() {
  return <S extends ZoudCore<T>>(s: ToZoudEqual<Infer<S>, T> extends true ? S : ToZoudTarget<S, T>): S => s as S
}
