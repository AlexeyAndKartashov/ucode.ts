/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { StrictArrayItems } from '@aak-core/types'

export function arrayItemsGuard<const I>() {
  return <const A extends ReadonlyArray<I>>(arr: A & StrictArrayItems<I, A>): A => arr
}
