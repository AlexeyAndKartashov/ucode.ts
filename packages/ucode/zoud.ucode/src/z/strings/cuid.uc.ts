/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

/**
 * @deprecated CUID v1 is deprecated by its authors due to information leakage (timestamps embedded in the id). Use `z.cuid2()` instead
 * @see https://github.com/paralleldrive/cuid
 */
/* @__NO_SIDE_EFFECTS__ */
export function cuid() {
  return stringFormat('cuid', regexes.cuid)
}

/* @__NO_SIDE_EFFECTS__ */
export function cuid2() {
  return stringFormat('cuid2', regexes.cuid2)
}
