/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export function isNullable(arg: unknown): arg is null | undefined | void {
  return typeof arg === 'undefined' || arg === null
}

export function isNonNullable<T>(arg?: T | null | undefined | void): arg is T {
  return typeof arg !== 'undefined' && arg !== null
}
