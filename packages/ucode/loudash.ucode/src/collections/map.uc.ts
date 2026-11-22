/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { preallocArray, reallocArray, setPrototypeOf, toString } from '../loudash.uc.ts'

const _entries: unique symbol = Symbol('entries')
const _keys: unique symbol = Symbol('keys')
const _values: unique symbol = Symbol('values')

export type MapEntry<K = unknown, V = unknown> = [key: K, value: V]
export type MapEntries<K = unknown, V = unknown> = Array<MapEntry<K, V>>

export interface Map<K, V> {
  [_entries]: MapEntries<K, V>
  [_keys]: Array<K> | null
  [_values]: Array<V> | null

  clear(): void
  /**
   * @returns true if an element in the Map existed and has been removed, or false if the element does not exist.
   */
  delete(key: K): boolean
  /**
   * Executes a provided function once per each key/value pair in the Map, in insertion order.
   */
  forEach(
    callbackfn: (value: V, key: K, map: Map<K, V>) => void,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    thisArg?: any,
  ): void
  /**
   * Returns a specified element from the Map object. If the value that is associated to the provided key is an object, then you will get a reference to that object and any change made to that object will effectively modify it inside the Map.
   * @returns Returns the element associated with the specified key. If no element is associated with the specified key, undefined is returned.
   */
  get(key: K): V | null
  /**
   * @returns boolean indicating whether an element with the specified key exists or not.
   */
  has(key: K): boolean
  /**
   * Adds a new element with a specified key and value to the Map. If an element with the same key already exists, the element will be updated.
   */
  set<This extends Map<K, V>>(this: This, key: K, value: V): this
  /**
   * @returns the number of elements in the Map.
   */
  readonly size: number
  /**
   * Returns an iterable of key, value pairs for every entry in the map.
   */
  entries(): Array<MapEntry<K, V>>

  /**
   * Returns an iterable of keys in the map
   */
  keys(): Array<K>

  /**
   * Returns an iterable of values in the map
   */
  values(): Array<V>
}

export interface ReadonlyMap<K, V> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  forEach(callbackfn: (value: V, key: K, map: ReadonlyMap<K, V>) => void, thisArg?: any): void
  get(key: K): V | undefined
  has(key: K): boolean
  readonly size: number
  entries(): Array<MapEntry<K, V>>
  keys(): Array<K>
  values(): Array<V>
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getProto<T extends Map<any, any>>(methods: T) {
  return methods
}

const MapProto = getProto({
  // @ts-expect-error: The ucode tostring hook is not part of the public Map interface.
  tostring() {
    return this[_entries]
  },

  clear() {
    this[_entries] = []
    this[_keys] = null
    this[_values] = null
    // @ts-expect-error: size is readonly to callers but maintained by the implementation.
    this.size = 0
  },

  delete(k) {
    let idx = -1
    let foundKey: null | typeof k = null

    for (const entry of this[_entries]) {
      idx++
      if (k === entry[0]) {
        foundKey = k
        break
      }
    }

    if (foundKey) {
      splice(this[_entries], idx, 1)
      this[_keys] = null
      this[_values] = null
      // @ts-expect-error: size is readonly to callers but maintained by the implementation.
      this.size -= 1

      return true
    }

    return false
  },

  get(k) {
    for (const e of this[_entries]) {
      if (k === e[0]) return e[1]
    }
    return null
  },

  has(k) {
    for (const e of this[_entries]) {
      if (k === e[0]) return true
    }
    return false
  },

  set(k, v) {
    for (const e of this[_entries]) {
      if (k === e[0]) {
        e[1] = v
        this[_values] = null
        return this
      }
    }

    push(this[_entries], [k, v])
    this[_keys] = null
    this[_values] = null
    // @ts-expect-error: size is readonly to callers but maintained by the implementation.
    this.size += 1

    return this
  },

  entries() {
    const len = this.size
    const pairs = preallocArray<MapEntries>(len)

    for (let idx = 0; idx < len; idx++) {
      const pair = this[_entries][idx]!
      pairs[idx] = [pair[0], pair[1]]
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const self = this
    return pairs as (typeof self)[typeof _entries]
  },

  keys() {
    if (!this[_keys]) {
      const len = length(this[_entries])
      this[_keys] = preallocArray(len)

      for (let idx = 0; idx < len; idx++) {
        this[_keys][idx] = this[_entries][idx]![0]
      }
    }

    return [...this[_keys]]
  },

  values() {
    if (!this[_values]) {
      const len = length(this[_entries])
      this[_values] = preallocArray(len)

      for (let idx = 0; idx < len; idx++) {
        this[_values][idx] = this[_entries][idx]![1]
      }
    }

    return [...this[_values]]
  },

  forEach(callbackfn, thisArg) {
    if (thisArg) {
      for (const e of this[_entries]) {
        call(callbackfn, thisArg, null, e[1], e[0], this)
      }
    } else {
      for (const e of this[_entries]) {
        callbackfn(e[1], e[0], this)
      }
    }
  },
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function newMap(): Map<any, any>
export function newMap<K, V>(entries?: MapEntries<K, V> | null | undefined): Map<K, V>
export function newMap(entries?: MapEntries<unknown, unknown> | null | undefined): Map<unknown, unknown> {
  const entr: MapEntries = []
  const size = entries ? length(entries) : 0

  if (size && entries) {
    reallocArray(entr, size)

    for (let idx = 0; idx < size; idx++) {
      const e = entries[idx]
      const k = e?.[0]

      if (!e || length(e) !== 2 || k === null) die(`Invalid map entry: ${toString(e)}`)

      entr[idx] = [k, e[1]]
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return setPrototypeOf<Map<any, any>>()(MapProto)({
    size,
    [_entries]: entr,
    [_keys]: null,
    [_values]: null,
  })
}
