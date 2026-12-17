/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { LiteralUnion } from 'loudash.ucode/types'
import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

/* @__NO_SIDE_EFFECTS__ */
export function mac(opts?: { delimiter?: LiteralUnion<':' | '-'> | null | undefined }) {
  return stringFormat('mac', regexes.mac(opts?.delimiter))
}
