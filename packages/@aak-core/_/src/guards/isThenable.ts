/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybePromise } from '@aak-core/types'

export function isThenable<T>(arg: MaybePromise<T>): arg is Promise<T> {
  return arg && typeof arg === 'object' && 'then' in arg && typeof arg.then === 'function'
}
