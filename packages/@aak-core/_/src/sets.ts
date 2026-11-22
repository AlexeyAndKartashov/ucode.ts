/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export function setsIntersection<T>(a: Set<T>, b: Set<T>): Set<T> {
  if (typeof a.intersection === 'function') return a.intersection(b)

  const iterable = a.size < b.size ? a : b
  const compared = a.size < b.size ? b : a

  const result = new Set<T>()

  for (const item of iterable) {
    compared.has(item) && result.add(item)
  }

  return result
}

export function setsDifference<T>(a: Set<T>, b: Set<T>): Set<T> {
  if (typeof a.difference === 'function') return a.difference(b)

  const result = new Set<T>()

  for (const item of a) {
    !b.has(item) && result.add(item)
  }

  return result
}
