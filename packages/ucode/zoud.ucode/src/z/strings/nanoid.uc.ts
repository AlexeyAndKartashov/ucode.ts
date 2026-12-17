/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isNullable, isUInt64 } from 'loudash.ucode'
import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

/* @__NO_SIDE_EFFECTS__ */
export function nanoid(opts?: { length?: number } | null | undefined) {
  const len = opts?.length ?? null
  assert(isNullable(len) || isUInt64(len), `Invalid nanoid length: ${len}`)

  const pattern = isNullable(len) ? regexes.nanoid : regexes.nanoidOfLength(len)
  return stringFormat('nanoid', pattern)
}
