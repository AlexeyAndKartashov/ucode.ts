/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { GuardedType } from '@aak-core/types'

export function every<T, U extends T, Guard extends (value: T, index: number, array: T[]) => value is U>(
  array: ReadonlyArray<T>,
  predicate: Guard,
): array is GuardedType<Guard>[]
export function every<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): boolean
export function every<U>(
  array: ReadonlyArray<unknown>,
  predicate: (value: unknown, index: number, array: ReadonlyArray<unknown>) => value is U,
): array is U[]
export function every<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): boolean {
  return array.every(iteratee)
}
