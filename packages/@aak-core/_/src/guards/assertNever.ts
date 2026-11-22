/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { AssertNever, TStrictEmptyObject } from '@aak-core/types'

export function assertNever<T, U extends TStrictEmptyObject | AssertNever<T>[]>(arg: never | U): never {
  throw new Error(`Expected "assertNever" should be never calls with arg: "${arg}"`)
}
