/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TLiteral } from './base.d.ts'
import type { IsNever } from './is.d.ts'

export type Literals<T> = _Literals<T>
// prettier-ignore
export type _Literals<T, Original = T> =
  T extends TLiteral
    ? T extends string ? (string extends T ? never : T)
    : T extends number ? (number extends T ? never : T)
    : T extends null ? (null extends T ? never : T)
    : T extends boolean
      ? [boolean] extends [Original]
        ? never
        : T
      : never
    : never

export type IsLiteral<T> = IsNever<_Literals<T>> extends true ? false : true

// todo tests
