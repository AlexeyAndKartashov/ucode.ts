/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Writeable } from 'loudash.ucode/types'
import { includes, isArray, isNonNullable, isPlainObject, isString, preallocArray, toString } from 'loudash.ucode'
import { decodeSearchParam, encodeSearchParam } from './encode-decode.uc.ts'

export const _entries: unique symbol = Symbol('entries')
export const _sync: unique symbol = Symbol('sync')
export const _fromString: unique symbol = Symbol('fromString')

type URLSearchParamsEntries = Record<string, string[]>

/**
 * The **`URLSearchParams`** interface defines utility methods to work with the query string of a URL.
 *
 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams)
 */
export interface URLSearchParams {
  [_entries]: URLSearchParamsEntries
  [_sync](): void

  readonly value: string
  /**
   * The **`size`** read-only property of the URLSearchParams interface indicates the total number of search parameter entries.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams/size)
   */
  readonly size: number
  /**
   * The **`append()`** method of the URLSearchParams interface appends a specified key/value pair as a new search parameter.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams/append)
   */
  append(name: string, value: string): void
  /**
   * The **`delete()`** method of the URLSearchParams interface deletes specified parameters and their associated value(s) from the list of all search parameters.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams/delete)
   */
  delete(name: string, value?: string | null | undefined): void
  /**
   * The **`get()`** method of the URLSearchParams interface returns the first value associated to the given search parameter.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams/get)
   */
  get(name: string): string | null
  /**
   * The **`getAll()`** method of the URLSearchParams interface returns all the values associated with a given search parameter as an array.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams/getAll)
   */
  getAll(name: string): string[]
  /**
   * The **`has()`** method of the URLSearchParams interface returns a boolean value that indicates whether the specified parameter is in the search parameters.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams/has)
   */
  has(name: string, value?: string | null | undefined): boolean
  /**
   * The **`set()`** method of the URLSearchParams interface sets the value associated with a given search parameter to the given value.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams/set)
   */
  set(name: string, value: string): void
  /**
   * The **`URLSearchParams.sort()`** method sorts all key/value pairs contained in this object in place and returns `undefined`.
   *
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/URLSearchParams/sort)
   */
  sort(): void

  [_fromString](raw: string): void
  toString(): string
  tostring(): string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  forEach(callbackfn: (value: string, key: string, parent: URLSearchParams) => void, thisArg?: any): void

  entries(): [key: string, value: string][]
  keys(): string[]
  values(): string[]
}

const URLSearchParamsProto = {
  [_entries]: {},
  size: 0,
  value: '',

  [_sync]() {
    const self: Writeable<URLSearchParams> = this

    self.value = this.toString()

    self.size = 0
    for (const k in this[_entries]) {
      self.size += this[_entries][k] ? length(this[_entries][k]) : 0
    }
  },

  append(name: string, value) {
    const k = toString(name)
    const v = toString(value)
    if (k in this[_entries]) {
      push(this[_entries][k]!, v)
    } else {
      this[_entries][k] = [v]
    }
    this[_sync]()
  },

  delete(name, value) {
    const k = toString(name)
    const v = isNonNullable(value) ? toString(value) : null

    if (!(k in this[_entries])) return

    let hasChanges = false
    if (v !== null) {
      const vals = this[_entries][k]
      if (!vals) return

      const nextVals = filter(vals, (item) => item !== v)
      const nextLen = length(nextVals)
      if (nextLen !== length(vals)) {
        if (!nextLen) {
          delete this[_entries][k]
        } else {
          this[_entries][k] = nextVals
        }

        hasChanges = true
      }
    } else {
      delete this[_entries][k]
      hasChanges = true
    }

    if (hasChanges) {
      this[_sync]()
    }
  },

  set(name, value) {
    this[_entries][toString(name)] = [toString(value)]
    this[_sync]()
  },

  get(name) {
    const k = toString(name)
    return k in this[_entries] ? (this[_entries][k]![0] ?? null) : null
  },

  getAll(name) {
    const k = toString(name)
    return k in this[_entries] ? [...this[_entries][k]!] : []
  },

  has(name, value) {
    const n = toString(name)
    return isArray(this[_entries][n]) && (isNonNullable(value) ? includes(this[_entries][n], toString(value)) : true)
  },

  sort() {
    const sortedKeys = sort(keys(this[_entries]))
    const nextEntries: URLSearchParamsEntries = {}
    for (const k of sortedKeys) {
      nextEntries[k] = this[_entries][k]!
    }
    this[_entries] = nextEntries
    this[_sync]()
  },

  keys() {
    const keys: string[] = preallocArray(this.size)

    let idx = -1
    for (const k in this[_entries]) {
      for (const _v of this[_entries][k]!) {
        idx++
        keys[idx] = k
      }
    }

    return keys
  },

  values() {
    const vals: string[] = preallocArray(this.size)

    let idx = -1
    for (const k in this[_entries]) {
      for (const v of this[_entries][k]!) {
        idx++
        vals[idx] = v
      }
    }

    return vals
  },

  entries() {
    const entries: Array<[key: string, value: string]> = preallocArray(this.size)

    let idx = -1
    for (const k in this[_entries]) {
      for (const v of this[_entries][k]!) {
        idx++
        entries[idx] = [k, v]
      }
    }

    return entries
  },

  forEach(callbackfn, thisArg) {
    for (const k in this[_entries]) {
      const e = this[_entries][k]
      if (!e) continue
      for (const v of e) {
        if (thisArg) {
          call(callbackfn, thisArg, null, v, k, this)
        } else {
          callbackfn(k, v, this)
        }
      }
    }
  },

  tostring() {
    return this.toString()
  },

  toString() {
    const parts: string[] = []
    for (const k in this[_entries]) {
      const encKey = encodeSearchParam(k)
      for (const v of this[_entries][k]!) {
        push(parts, encKey + '=' + encodeSearchParam(v))
      }
    }
    return join('&', parts)
  },

  [_fromString](raw) {
    this[_entries] = {}
    const clean = replace(raw, /^\?/, '')
    if (!length(clean)) return

    for (const pair of split(clean, '&')) {
      if (!length(pair)) continue
      const eqIdx = index(pair, '=')
      if (eqIdx >= 0) {
        const k = decodeSearchParam(substr(pair, 0, eqIdx))
        const v = decodeSearchParam(substr(pair, eqIdx + 1))
        const entry = this[_entries][k]
        if (entry) {
          push(entry, v)
        } else {
          this[_entries][k] = [v]
        }
      } else {
        const k = decodeSearchParam(pair)
        const entry = this[_entries][k]
        if (entry) {
          push(entry, '')
        } else {
          this[_entries][k] = ['']
        }
      }
    }

    this[_sync]()
  },
} satisfies URLSearchParams

export function newURLSearchParams(
  init?: string[][] | Record<string, string> | string | URLSearchParams | null | undefined,
): URLSearchParams {
  const inst: URLSearchParams = proto(
    {
      [_entries]: {},
    },
    URLSearchParamsProto,
  )

  if (!init) return inst

  if (isString(init)) {
    inst[_fromString](init)
    return inst
  }

  if (isArray(init)) {
    for (const entry of init) {
      assert(isArray(entry) && length(entry) === 2, 'Expected [key, value] pair')
      const k = toString(entry[0])
      const v = toString(entry[1])

      if (k in inst[_entries]) {
        push(inst[_entries][k]!, v)
      } else {
        inst[_entries][k] = [v]
      }
    }
  } else if (isPlainObject(init)) {
    if (_entries in init) {
      const sp = init as unknown as URLSearchParams
      for (const k in sp[_entries]) {
        inst[_entries][k] = [...sp[_entries][k]!]
      }
    } else {
      for (const k in init) {
        inst[_entries][k] = [toString(init[k])]
      }
    }
  }

  inst[_sync]()
  return inst
}
