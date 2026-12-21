/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from 'loudash.ucode/types'
import { isNullable } from 'loudash.ucode'
import { Error } from 'system.ucode'

type TErrorAsNumeric = boolean | null | undefined

export function clearErrors(errorFn: (numeric?: TErrorAsNumeric) => string | number | null) {
  // eslint-disable-next-line no-empty
  while (errorFn()) {}
}
export function createError(err: unknown, numeric?: Maybe<undefined | boolean>): Maybe<Error> {
  if (isNullable(err)) return null

  const msg = numeric ? null : err
  const code = numeric ? (err as number) : null

  return Error(msg, { code })
}
