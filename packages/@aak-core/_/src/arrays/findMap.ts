/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isNonNullable } from '../guards.ts'

export function findMap<T, U>(
  array: ReadonlyArray<T>,
  iteratee: (item: T, index: number, array: ReadonlyArray<T>) => U | null | undefined,
): U | null {
  for (let idx = 0, len = array.length; idx < len; idx++) {
    const item = array[idx]!

    const mapped = iteratee(item, idx, array)
    if (isNonNullable(mapped)) {
      return mapped
    }
  }

  return null
}
