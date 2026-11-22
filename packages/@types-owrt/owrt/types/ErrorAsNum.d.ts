/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from '@aak-core/types'

export type ErrorAsNumArg = Maybe<boolean | undefined>

export type ErrorReturnType = Maybe<string>

// prettier-ignore
export type ErrorAsNumReturnType<ErrAsNum extends ErrorAsNumArg> = Maybe<
  [ErrAsNum] extends [true]
    ? number
    : [ErrAsNum] extends [false]
      ? string
      : [ErrAsNum] extends [boolean]
        ? number | string
        : string
>
