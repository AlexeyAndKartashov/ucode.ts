/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export type TPrimitive = string | number | boolean | symbol | bigint

export type TLiteral = string | number | boolean | null

export type TStringified = string | number | bigint | boolean | null | undefined

export type Maybe<T> = T | null

export type MaybePromise<T> = T | Promise<T>

export type Satisfies<T extends U, U> = T

// https://github.com/microsoft/TypeScript/issues/29729#issuecomment-700527227
export type LiteralUnion<T extends U, U = string> = T | (U extends any ? U & Record<never, never> : never)
