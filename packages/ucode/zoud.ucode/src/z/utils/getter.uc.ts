/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isFunction } from 'loudash.ucode'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Getter<T, This = any> = (this: This) => T
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MaybeGetter<T, This = any> = T | ((this: This) => T)
export type GetterGet<G> = G extends () => infer R ? R : G

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getterGet<T extends MaybeGetter<unknown>>(arg: T, thisArg: any): GetterGet<T> {
  return isFunction(arg) ? call(arg, thisArg) : (arg as GetterGet<T>)
}
