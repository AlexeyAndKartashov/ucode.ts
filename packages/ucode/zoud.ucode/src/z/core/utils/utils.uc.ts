/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { assertIs, isFunction, isNonNullable } from 'loudash.ucode'
import type { ZoudCore } from '../core.uc.ts'

export function clampMax(min: number, max: number | null): number | null {
  return isNonNullable(max) && max < min ? min : max
}

export function clampMin(min: number | null, max: number): number | null {
  return isNonNullable(min) && min > max ? max : min
}

export function proxyProp<W extends ZoudCore, S extends ZoudCore, K extends keyof (W | S)>(wrapper: W, inner: S, prop: K) {
  const val = inner[prop]

  assertIs<S>(wrapper)

  if (isFunction(val)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    wrapper[prop] = (() => call(val, inner)) as any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (wrapper[prop] as any)()
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  wrapper[prop] = val as any
  return val
}
