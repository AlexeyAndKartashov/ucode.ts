/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export {
  deepEqual as isEqual,
  shallowEqual as isShallowEqual,
  sameValueEqual as isSameValueEqual,
  sameValueZeroEqual as isSameValueZeroEqual,
  strictEqual as isStrictEqual,
  circularDeepEqual as isCircularDeepEqual,
  circularShallowEqual as isCircularShallowEqual,
  strictDeepEqual as isStrictDeepEqual,
  strictShallowEqual as isStrictShallowEqual,
  strictCircularDeepEqual as isStrictCircularDeepEqual,
  strictCircularShallowEqual as isStrictCircularShallowEqual,
  createCustomEqual,
} from 'fast-equals'
