/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { KeyofUnion, StrictObjectKeys } from '@aak-core/types'

export function objectKeysGuard<const O extends object>(_obj?: O) {
  return <const A extends ReadonlyArray<KeyofUnion<O>>>(arr: A & StrictObjectKeys<O, A>): A => arr
}
