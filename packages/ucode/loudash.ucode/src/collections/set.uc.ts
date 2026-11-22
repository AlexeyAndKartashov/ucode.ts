/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { preallocArray, setPrototypeOf } from '../loudash.uc.ts'
import type { MapEntries } from './map.uc.ts'

const _values: unique symbol = Symbol('values')

export interface Set<T> {
  [_values]: T[]

  /**
   * Appends a new element with a specified value to the end of the Set.
   */
  add(value: T): this

  clear(): void
  /**
   * Removes a specified value from the Set.
   * @returns Returns true if an element in the Set existed and has been removed, or false if the element does not exist.
   */
  delete(value: T): boolean
  /**
   * Executes a provided function once per each value in the Set object, in insertion order.
   */
  forEach(
    callbackfn: (value: T, value2: T, set: Set<T>) => void,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    thisArg?: any,
  ): void
  /**
   * @returns a boolean indicating whether an element with the specified value exists in the Set or not.
   */
  has(value: T): boolean
  /**
   * @returns the number of (unique) elements in Set.
   */
  readonly size: number
  /**
   * Returns an iterable of [v,v] pairs for every value `v` in the set.
   */
  entries(): Array<[T, T]>

  /**
   * Despite its name, returns an iterable of the values in the set.
   */
  keys(): Array<T>

  /**
   * Returns an iterable of values in the set.
   */
  values(): Array<T>
}

export interface ReadonlySet<T> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  forEach(callbackfn: (value: T, value2: T, set: ReadonlySet<T>) => void, thisArg?: any): void
  has(value: T): boolean
  readonly size: number
  entries(): Array<[T, T]>
  keys(): Array<T>
  values(): Array<T>
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getProto<T extends Set<any>>(methods: T) {
  return methods
}

const SetProto = getProto({
  // @ts-expect-error: The ucode tostring hook is not part of the public Set interface.
  tostring() {
    return this[_values]
  },

  clear() {
    this[_values] = []
    // @ts-expect-error: size is readonly to callers but maintained by the implementation.
    this.size = 0
  },

  delete(k) {
    const idx = index(this[_values], k)
    if (idx >= 0) {
      splice(this[_values], idx, 1)
      // @ts-expect-error: size is readonly to callers but maintained by the implementation.
      this.size -= 1

      return true
    }

    return false
  },

  has(k) {
    return index(this[_values], k) >= 0
  },

  add(v) {
    if (index(this[_values], v) < 0) {
      push(this[_values], v)
      // @ts-expect-error: size is readonly to callers but maintained by the implementation.
      this.size += 1
    }

    return this
  },

  entries() {
    const len = this.size
    const pairs = preallocArray<MapEntries>(len)

    for (let idx = 0; idx < len; idx++) {
      pairs[idx] = [this[_values][idx], this[_values][idx]]
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const self = this
    return pairs as (typeof self)[typeof _values]
  },

  keys() {
    return [...this[_values]]
  },

  values() {
    return [...this[_values]]
  },

  forEach(callbackfn, thisArg) {
    if (thisArg) {
      for (const v of this[_values]) {
        call(callbackfn, thisArg, null, v, v, this)
      }
    } else {
      for (const v of this[_values]) {
        callbackfn(v, v, this)
      }
    }
  },
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function newSet(): Set<any>
export function newSet<T>(values?: ReadonlyArray<T> | null | undefined): Set<T>
export function newSet(values?: ReadonlyArray<unknown> | null | undefined): Set<unknown> {
  const vals = values ? uniq(values) : []
  const size = length(vals)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return setPrototypeOf<Set<any>>()(SetProto)({
    size,
    [_values]: values ? uniq(values) : [],
  })
}
