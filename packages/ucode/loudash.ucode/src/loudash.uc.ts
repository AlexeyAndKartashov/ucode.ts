/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type {
  Assign,
  AssignDeep,
  Defaults,
  DefaultsDeep,
  GuardedType,
  IntersectUnions,
  KeyofUnion,
  LiteralUnion,
  Maybe,
  MaybeArray,
  NonEmptyArray,
  ObjectEntries,
  ObjectFromEntries,
  ObjectsUnion2ObjectValuesUnion,
  OmitUnion,
  PickUnion,
  RequiredAtLeastOneProperty,
  StrictArrayItems,
  StrictObjectKeys,
  TFunction,
  TObjectEntries,
  TStrictEmptyArray,
  TStrictEmptyObject,
  TUnknownObject,
  ToArray,
  UnwrapArray,
} from '../types'
import { isStringSymbolPrefixed } from './globals.uc.ts'
import { ceil, floor, isInfinite, isInteger, isNaN, isNumber, isUInt64, parseInt } from './numbers.uc.ts'

/**
 * ==========
 * Guards
 * ==========
 */
/***/

export function isNull(arg: unknown): arg is null {
  return arg === null
}

export function isNotNull<T>(arg: T): arg is Exclude<T, null> {
  return arg !== null
}

export const UNDEFINED: undefined = Symbol('UNDEFINED') as unknown as undefined

export function isUndefined(arg: unknown): arg is undefined {
  return arg === UNDEFINED
}

export function isNotUndefined<T>(arg: T): arg is Exclude<T, undefined | void> {
  return arg !== UNDEFINED
}

export function isNullable(arg: unknown): arg is null | undefined | void {
  return arg === null || arg === UNDEFINED
}

export function isNonNullable<T>(arg?: T | null | undefined | void): arg is NonNullable<T> {
  return arg !== null && arg !== UNDEFINED
}

export function isString(arg: unknown): arg is string {
  return type(arg) === 'string' && !isStringSymbolPrefixed(arg)
}

export function isSymbol(arg: unknown): arg is symbol {
  return type(arg) === 'string' && isStringSymbolPrefixed(arg)
}

export function isPropertyKey(arg: unknown): arg is PropertyKey {
  return isString(arg) || isNumber(arg) || isSymbol(arg)
}

export function isBoolean(arg: unknown): arg is boolean {
  return type(arg) === 'bool'
}

export function isFunction(arg: unknown): arg is TFunction {
  return type(arg) === 'function'
}

export function isRegExp(arg: unknown): arg is RegExp {
  return type(arg) === 'regexp'
}

export function isArray(arg: unknown): arg is unknown[] | readonly unknown[] {
  return type(arg) === 'array'
}

export function isStrictEmptyArray(arg: unknown): arg is TStrictEmptyArray {
  return type(arg) === 'array' && !length(arg as unknown[])
}

export function isPlainObject(arg: unknown): arg is TUnknownObject {
  return type(arg) === 'object'
}

export function isResource(arg: unknown): arg is TUnknownObject {
  return type(arg) === 'resource'
}

export function isObject(arg: unknown): arg is object {
  return isPlainObject(arg) || isResource(arg)
}

export function isStrictEmptyObject(arg: unknown): arg is TStrictEmptyObject {
  return isPlainObject(arg) && !length(keys(arg))
}

export function isIStringable<T>(arg: unknown): arg is T & IStringable {
  return isObject(arg) && 'tostring' in arg && isFunction(arg['tostring'])
}

export function guardNever<T extends never>(arg: T): T {
  return arg
}

export function assertNever<T extends never>(arg: T, msg?: string | null): never {
  die(msg || `Unexpected value in exhaustive check: ${arg}`)
}

export function guardEmptyObject<T extends TStrictEmptyObject>(arg: T): T {
  return arg
}

export function objectHasKeys(arg: object): arg is TUnknownObject {
  for (const _k in arg) return true
  return false
}

export function assertEmptyObject(obj: TStrictEmptyObject, message?: Maybe<string>): asserts obj is TStrictEmptyObject {
  objectHasKeys(obj) && die(sprintf(message ?? 'Expected empty object, given: `%J`', obj))
}

export function guardEmptyArray<T extends TStrictEmptyArray>(arg: T): T {
  return arg
}

export function assertEmptyArray(arr: TStrictEmptyArray, message?: Maybe<string>): asserts arr is TStrictEmptyArray {
  length(arr) && die(sprintf(message ?? 'Expected empty array, given: `%J`', arr))
}

export function objectKeysGuard<const O extends object>(_obj?: O) {
  return <A extends ReadonlyArray<KeyofUnion<O>>>(arr: A & StrictObjectKeys<O, A>): A => arr
}

export function arrayItemsGuard<const I>() {
  return <A extends ReadonlyArray<I>>(arr: A & StrictArrayItems<I, A>): A => arr
}

export function assertIs<T>(_arg: unknown): asserts _arg is T {}

/**
 * =============
 * Boolean utils
 * =============
 */
/***/

type BoolYes = 'y' | 'Yes' | 'On' | 'true' | 'True' | 'Enabled'
type BoolNo = 'n' | 'No' | 'Off' | 'false' | 'False' | 'Disabled'
type BoolYesNo = BoolYes | BoolNo | Lowercase<BoolYes | BoolNo> | Uppercase<BoolYes | BoolNo>

export function parseBoolean(arg: Maybe<undefined | boolean | number | LiteralUnion<BoolYesNo>>): boolean {
  if (isString(arg)) {
    const str = lc(trim(arg))
    switch (str) {
      case 'y':
      case 'yes':
      case 'on':
      case 'true':
      case 'enabled':
        return true
      case 'n':
      case 'no':
      case 'off':
      case 'false':
      case 'disabled':
        return false
      default:
        parseInt(str)
    }
  }

  return !!arg
}

/**
 * ==============
 * String utils
 * ==============
 */
/***/

export function toString(arg: unknown): string {
  return (
    isString(arg) ? arg
    : isIStringable(arg) ? arg.tostring()
    : sprintf('%s', arg)
  )
}

export function startsWith(str: string, searchString: string): boolean {
  return index(str, searchString) === 0
}

export function endsWith(str: string, searchString: string): boolean {
  const pos = rindex(str, searchString)
  return pos !== -1 && pos + length(searchString) === length(str)
}

export function repeat(str: string, count: number): string {
  const n = parseInt(count)

  assert(isInteger(n), '`count` should be integer')
  assert(n >= 0, '`count` should be >= 0')

  if (n === 1) return str

  // O(n)
  if (n <= 100) {
    let res = ''
    let i = n
    while (i--) {
      res += str
    }
    return res
  }

  // binary exponentiation, O(log N)
  let res = ''
  let p = str
  let remaining = n

  while (remaining > 0) {
    if (remaining % 2 === 1) {
      res += p
    }
    if (remaining > 1) {
      p += p
    }
    remaining = floor(remaining / 2)
  }

  return res
}

function getPadding(currentLen: number, targetLength: number, fillStr: string): string {
  const targetLen = parseInt(targetLength)

  if (targetLen <= currentLen || isInfinite(targetLen)) return ''

  fillStr = isNullable(fillStr) || !fillStr ? ' ' : fillStr
  const padLen = targetLen - currentLen

  if (length(fillStr) === padLen) return fillStr
  if (length(fillStr) > padLen) return substr(fillStr, 0, padLen)

  const fullRepeats = parseInt(padLen / length(fillStr))
  const remainder = padLen % length(fillStr)

  return repeat(fillStr, fullRepeats) + substr(fillStr, 0, remainder)
}

export function padStart(str: string | number, targetLength: number = 0, fillStr: string = ' '): string {
  assert(targetLength >= 0, '`targetLength` should be >= 0')

  return getPadding(length(`${str}`), targetLength, fillStr) + str
}

export function padEnd(str: string | number, targetLength: number = 0, fillStr: string = ' '): string {
  assert(targetLength >= 0, '`targetLength` should be >= 0')

  return str + getPadding(length(`${str}`), targetLength, fillStr)
}

export function indent(str: string, count: number, fillStr?: Maybe<' ' | '\t'>): string {
  const strLen = length(str)
  if (count === 0 || !strLen) return str

  fillStr = !fillStr ? ' ' : fillStr
  const fillStrLen = length(fillStr)

  let transform: (line: string) => string

  if (count > 0) {
    const padding = repeat(fillStr, count)

    transform = (line) => (length(line) > 0 ? padding + line : line)
  } else {
    const absCount = count < 0 ? -count : count
    const padLen = absCount * fillStrLen

    transform = (line) => {
      let i = 0
      while (i < padLen && substr(line, i, fillStrLen) === fillStr) {
        i += fillStrLen
      }
      return i > 0 ? substr(line, i) : line
    }
  }

  let result = ''
  let lineStart = 0

  const nlOrd = ord('\n')

  for (let idx = 0; idx < strLen; idx++) {
    if (ord(str, idx) !== nlOrd) continue

    const line = substr(str, lineStart, idx - lineStart)

    result += transform(line) + '\n'

    lineStart = idx + 1
  }

  if (lineStart < strLen) {
    const rest = substr(str, lineStart)
    result += transform(rest)
  }

  return result
}

export function isAscii(str: string): boolean {
  const lf = ord('\n')
  const cr = ord('\r')
  const tab = ord('\t')

  for (let idx = 0, len = length(str); idx < len; idx++) {
    const byte = ord(str, idx)

    if (!byte) continue

    const isSafeChar = (byte >= 32 && byte <= 126) || byte === lf || byte === cr || byte === tab

    if (!isSafeChar) {
      return false
    }
  }

  return true
}

/**
 * SDBM non-cryptographic hash function
 *
 * @see https://github.com/sindresorhus/sdbm
 *
 * @param {string} str
 * @returns {number}
 */
export function hash(str: string): number {
  let hash = 0

  for (let idx = 0, len = length(str); idx < len; idx++) {
    const charCode = ord(str, idx) || 0
    hash = charCode + (hash << 6) + (hash << 16) - hash
    // 32-bit
    hash = hash & 0xffffffff
  }

  // consistent with js (signed int32)
  if (hash > 0x7fffffff) hash -= 0x100000000

  return hash
}

/**
 * ===========
 * Array utils
 * ===========
 */
/***/

// export function toArray<T, R extends ToArray<T>>(arg: T): [R] extends [never] ? never[] : R
export function toArray<T>(arg: T): ToArray<T>
export function toArray(arg: MaybeArray<unknown>): unknown[] {
  return isArray(arg) ? (arg as unknown[]) : [arg]
  // return isArray(arg) ? [...arg] : [arg]
}

export function reallocArray<T extends Array<unknown>>(arr: T, count: number): T {
  assert(isUInt64(count))
  if (count) arr[count - 1] ??= null
  return arr
}

export function allocArray<T>(count: number): T[] {
  return reallocArray([] as T[], count)
}

/**
 * Iterate through array
 */
export function forEach<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => void): void {
  for (let idx = 0, len = length(array); idx < len; idx++) {
    const item = array[idx]!

    iteratee(item, idx, array)
  }
}

/**
 * Find array item
 */
export function find<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): T | null {
  for (let idx = 0, len = length(array); idx < len; idx++) {
    const item = array[idx]!

    if (iteratee(item, idx, array)) {
      return item
    }
  }

  return null
}

/**
 * Find array item index or `-1`
 */
export function findIndex<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): number {
  for (let idx = 0, len = length(array); idx < len; idx++) {
    const item = array[idx]!

    if (iteratee(item, idx, array)) {
      return idx
    }
  }

  return -1
}

/**
 * Find array mapped item
 */
export function findMap<T, U>(
  array: ReadonlyArray<T>,
  iteratee: (item: T, index: number, array: ReadonlyArray<T>) => U | null | undefined | void,
): U | null {
  for (let idx = 0, len = length(array); idx < len; idx++) {
    const item = array[idx]!

    const mapped = iteratee(item, idx, array)
    if (isNonNullable(mapped)) {
      return mapped
    }
  }

  return null
}

/**
 * Return true if **any** element of array is truthy
 */
export function some<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): boolean {
  for (let idx = 0, len = length(array); idx < len; idx++) {
    const item = array[idx]!

    if (iteratee(item, idx, array)) {
      return true
    }
  }

  return false
}

/**
 * Return true if **all** elements of array is truthy
 */
export function every<T, U extends T, Guard extends (value: T, index: number, array: T[]) => value is U>(
  array: ReadonlyArray<T>,
  predicate: Guard,
): array is GuardedType<Guard>[]
export function every<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): boolean
export function every<U>(
  array: ReadonlyArray<unknown>,
  predicate: (value: unknown, index: number, array: ReadonlyArray<unknown>) => value is U,
): array is U[]
export function every<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): boolean {
  for (let idx = 0, len = length(array); idx < len; idx++) {
    const item = array[idx]!

    if (!iteratee(item, idx, array)) {
      return false
    }
  }

  return true
}

/**
 * Check exists item in array or substring in string
 */
export function includes<S extends string | null | undefined>(
  string: S,
  search: string,
): S extends string ? boolean
: S extends null | undefined ? false
: boolean
export function includes<T>(arg: ReadonlyArray<T>, item: T): boolean
export function includes<T>(arg: ReadonlyArray<T> | string, item: T | string): boolean {
  // @ts-expect-error: The public overloads pair each container with its corresponding item type.
  return index(arg, item) >= 0
}

export function fill<A extends Array<I>, I>(array: A, value: I): A {
  for (let i = 0, len = length(array); i < len; i++) {
    array[i] = value
  }
  return array
}

export function flatten<T>(array: ReadonlyArray<MaybeArray<T>>, depth?: number): T[] {
  depth ??= 1

  let preallocLen = 0
  for (const item of array) {
    if (isArray(item)) {
      preallocLen += length(item)
    } else {
      preallocLen += 1
    }
  }

  const result = allocArray(preallocLen)
  let resultIdx = 0

  for (const item of array) {
    if (isArray(item) && depth > 0) {
      const flattened = flatten(item, depth - 1)
      const flattenedLen = length(flattened)
      reallocArray(result, length(result) + flattenedLen)

      for (const flattenedItem of flattened) {
        result[resultIdx] = flattenedItem
        resultIdx += 1
      }
    } else {
      result[resultIdx] = item
      resultIdx += 1
    }
  }

  return result as T[]
}

export function flattenDeep<T>(array: ReadonlyArray<MaybeArray<T>>): T[] {
  return flatten(array, Infinity)
}

export function flatMap<T, U>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => U): UnwrapArray<U>[] {
  const result = [] as UnwrapArray<U>[]

  for (let idx = 0, len = length(array); idx < len; idx++) {
    const res = iteratee(array[idx]!, idx, array)

    if (isArray(res)) {
      push(result, ...res)
    } else {
      push(result, res)
    }
  }

  return result
}

export function intersect<T, U>(a: T[], a2: U[]): IntersectUnions<T, U>[]
export function intersect<T, U, S>(a: T[], a2: U[], a3: S[]): IntersectUnions<T, U, S>[]
export function intersect<T, U, S, I>(a: T[], a2: U[], a3: S[], a4: I[]): IntersectUnions<T, U, S, I>[]
export function intersect<T>(...arrays: T[][]): T[] {
  if (!length(arrays)) return []

  let result = arrays[0] ?? []

  for (let i = 1, len = length(arrays); i < len; i++) {
    result = filter(result, (item) => includes(arrays[i] ?? [], item))
  }

  return uniq(result)
}

export function difference<T>(array: ReadonlyArray<T>, ...others: ReadonlyArray<T>[]): T[] {
  return filter(array, (item) => {
    for (const other of others) {
      if (includes(other, item)) {
        return false
      }
    }
    return true
  })
}

export function without<T>(array: T[], ...items: T[]): T[] {
  return filter(array, (item) => !includes(items, item))
}

/**
 * @example
 * ```
 * const nums = [1, 2, 3, 4, 5, 6, 7, 8];
 * chunk(nums, 3); // [[1, 2, 3], [4, 5, 6], [7, 8]]
 * ```
 */
export function chunk<T>(array: T[], size: number): T[][] {
  if (size <= 0) return []

  const result: T[][] = allocArray(ceil(length(array) / size))

  let resultIdx = 0
  for (let idx = 0, len = length(array); idx < len; idx += size) {
    result[resultIdx] = slice(array, idx, idx + size)
    resultIdx += 1
  }

  return result
}

type MemoListIterator<T, TResult, TList> = (prev: TResult, curr: T, index: number, array: TList) => TResult

export function reduce<T>(array: ReadonlyArray<T>, iteratee: MemoListIterator<T, T, T[]>, accumulator?: null | undefined): T | undefined
export function reduce<T, TResult>(array: ReadonlyArray<T>, iteratee: MemoListIterator<T, TResult, T[]>, accumulator: TResult): TResult
export function reduce<T, TResult>(
  array: ReadonlyArray<T>,
  iteratee: MemoListIterator<T, T | TResult, T[]>,
  accumulator?: TResult | null | undefined,
): TResult | T | undefined {
  let idx = 0
  let acc = isNullable(accumulator) ? (idx++, array[0]) : accumulator

  for (let len = length(array); idx < len; idx++) {
    // @ts-expect-error: The public overloads relate the accumulator to the iteratee's result.
    acc = iteratee(acc, array[idx], idx, array)
  }

  return acc
}

export function concat(...args: ReadonlyArray<string | number>): string
export function concat<T>(...args: ReadonlyArray<MaybeArray<T>>): T[]
export function concat<T>(...args: ReadonlyArray<MaybeArray<T> | string | number>): T[] | string {
  let isConcatArrays = false
  let preallocLen = 0

  for (let idx = 0, len = length(args); idx < len; idx++) {
    const arg = args[idx]
    if (isArray(arg)) {
      preallocLen += length(arg)
      isConcatArrays = true
    } else {
      preallocLen += 1
    }
  }

  if (isConcatArrays) {
    const result = allocArray(preallocLen)
    let resultIdx = 0

    for (let idx = 0, len = length(args); idx < len; idx++) {
      const arg = args[idx]

      if (isArray(arg)) {
        for (let innerIdx = 0, innerLen = length(arg); innerIdx < innerLen; innerIdx++) {
          result[resultIdx] = arg[innerIdx]!
          resultIdx += 1
        }
      } else {
        result[resultIdx] = arg
        resultIdx += 1
      }
    }

    return result as T[]
  }

  return join('', args)
}

export function groupBy<T extends object, K extends keyof T>(array: ReadonlyArray<T>, prop: K): Record<K, T>
export function groupBy<T, K extends PropertyKey>(
  array: ReadonlyArray<T>,
  iteratee: (item: T, idx: number, array: ReadonlyArray<T>) => K,
): Record<K, T>
export function groupBy(
  array: ReadonlyArray<TUnknownObject>,
  propOrIteratee: PropertyKey | ((item: object, idx: number, array: ReadonlyArray<object>) => PropertyKey),
): Record<PropertyKey, object[]> {
  const result = {} as Record<PropertyKey, object[]>

  if (isPropertyKey(propOrIteratee)) {
    for (let idx = 0, len = length(array); idx < len; idx++) {
      const item = array[idx]!
      const key = toString(item[propOrIteratee] ?? null)

      result[key] ??= []
      push(result[key], item)
    }
  } else {
    for (let idx = 0, len = length(array); idx < len; idx++) {
      const item = array[idx]!
      const key = toString(propOrIteratee(item, idx, array) ?? null)

      result[key] ??= []
      push(result[key], item)
    }
  }

  return result
}

export function keyBy<T extends object, K extends keyof T>(array: ReadonlyArray<T>, prop: K): Record<K, T>
export function keyBy<T, K extends PropertyKey>(
  array: ReadonlyArray<T>,
  iteratee: (item: T, idx: number, array: ReadonlyArray<T>) => K,
): Record<K, T>
export function keyBy(
  array: ReadonlyArray<TUnknownObject>,
  propOrIteratee: PropertyKey | ((item: object, idx: number, array: ReadonlyArray<object>) => PropertyKey),
): Record<PropertyKey, object> {
  const result = {} as Record<PropertyKey, object>

  if (isPropertyKey(propOrIteratee)) {
    for (let idx = 0, len = length(array); idx < len; idx++) {
      const item = array[idx]!
      const key = toString(item[propOrIteratee] ?? null)

      result[key] = item
    }
  } else {
    for (let idx = 0, len = length(array); idx < len; idx++) {
      const item = array[idx]!
      const key = toString(propOrIteratee(item, idx, array) ?? null)

      result[key] = item
    }
  }

  return result
}

/**
 * ============
 * Object utils
 * ============
 */
/***/

export function forEachObject<const T extends object, O extends ObjectsUnion2ObjectValuesUnion<T>>(
  object: T,
  iteratee: (key: keyof O, value: O[keyof O], object: O) => void,
): void {
  const obj = object as unknown as O

  for (const key in obj) {
    iteratee(key, obj[key], obj)
  }
}

export function filterObject<const T extends object, O extends ObjectsUnion2ObjectValuesUnion<T>>(
  object: T,
  iteratee: (key: keyof O, value: O[keyof O], object: O) => boolean,
): T {
  const result = {} as T

  for (const key in object) {
    const val = object[key]

    // @ts-expect-error: The runtime key and value come from the same object variant.
    if (iteratee(key, val, object)) {
      result[key] = val
    }
  }

  return result
}

// export function mapObject<T extends object, O extends ObjectsUnion2ObjectValuesUnion<T>, M>(
//   object: T,
//   iteratee: (key: keyof O, value: O[keyof O], object: O) => M,
// ): Record<keyof O, M> {
//   const obj = object as unknown as O
//   const result = {} as Record<keyof T, M>

//   forEach(keys(obj), (key) => {
//     result[key] = iteratee(key, obj[key], obj)
//     // iteratee(key, obj[key], obj)
//   })

//   // forEachObject(object, (key) => {
//   //   result[key] = iteratee(key, object[key], object)
//   // })

//   return result
// }

export function entries<const T extends object>(object: T): ObjectEntries<T> {
  const objKeys = keys(object)
  const len = length(objKeys)

  const result = allocArray(len) as ObjectEntries<T>

  for (let idx = 0; idx < len; idx++) {
    const key = objKeys[idx]
    // @ts-expect-error: Each entry uses a key from the object and the value at that key.
    result[idx] = [key, object[key]]
  }

  return result
}

export function fromEntries<const E extends TObjectEntries>(entries: E): ObjectFromEntries<E> {
  const result = {} as ObjectFromEntries<E>

  for (const entry of entries) {
    // @ts-expect-error: The result type is derived from the input entries' key/value pairs.
    result[entry[0]] = entry[1]
  }

  return result
}

export function pick<const T extends object, const K extends KeyofUnion<T>>(object: T, keys: ReadonlyArray<K>): PickUnion<T, K>
export function pick(object: object, keys: ReadonlyArray<PropertyKey>): object
export function pick(object: TUnknownObject, keys: ReadonlyArray<PropertyKey>): object {
  const result = {} as TUnknownObject

  for (const key of keys) {
    if (exists(object, key)) {
      result[key] = object[key]
    }
  }

  return result
}

export function omit<const T extends object, const K extends KeyofUnion<T>>(object: T, omitKeys: ReadonlyArray<K>): OmitUnion<T, K>
export function omit(object: TUnknownObject, omitKeys: ReadonlyArray<PropertyKey>): object
export function omit(object: TUnknownObject, omitKeys: ReadonlyArray<PropertyKey>): object {
  const result = {} as TUnknownObject

  for (const key in object) {
    if (!includes(omitKeys, key)) {
      result[key] = object[key]
    }
  }

  return result
}

export function assign<const T extends object, const U extends ReadonlyArray<object>>(target: T, ...sources: U): Assign<T, U>
export function assign(target: TUnknownObject, ...sources: TUnknownObject[]): object
export function assign(target: TUnknownObject, ...sources: TUnknownObject[]): object {
  if (!length(sources)) {
    return target
  }

  for (const source of sources) {
    if (!isPlainObject(source)) {
      continue
    }

    for (const key of keys(source)) {
      target[key] = source[key]
    }
  }

  return target
}

export function merge<const T extends object, const U extends ReadonlyArray<object>>(target: T, ...sources: U): AssignDeep<T, U>
export function merge(target: TUnknownObject, ...sources: TUnknownObject[]): object
export function merge(target: TUnknownObject, ...sources: TUnknownObject[]): object {
  if (!length(sources)) {
    return target
  }

  for (const source of sources) {
    if (!isPlainObject(source)) {
      continue
    }

    for (const key of keys(source)) {
      const value = source[key]

      const targetValue = isPlainObject(value) && isPlainObject(target[key]) ? merge({ ...target[key] }, value) : value

      target[key] = targetValue
    }
  }

  return target
}

/**
 * @example
 * ```
 * defaults({ 'a': 1 }, { 'b': 2 }, { 'a': '3' });
 * // => { 'a': 1, 'b': 2 }
 * ```
 */
export function defaults<const T extends object>(target: T): T
export function defaults<const T extends object, const U extends ReadonlyArray<object>>(target: T, ...sources: U): Defaults<T, U>
export function defaults(target: TUnknownObject, ...sources: TUnknownObject[]): object {
  if (!length(sources)) {
    return target
  }

  for (const source of sources) {
    if (!isPlainObject(source)) {
      continue
    }

    for (const key of keys(source)) {
      if (!(key in target)) {
        target[key] = source[key]
      }
    }
  }

  return target
}

/**
 * @example
 * ```
 * defaultsDeep({a: {b: 2}}, {a: {b: 1, c: 3}});
 * // => {a: {b: 2, c: 3}}
 * ```
 */
export function defaultsDeep<const T extends object>(target: T): T
export function defaultsDeep<const T extends object, const U extends ReadonlyArray<object>>(target: T, ...sources: U): DefaultsDeep<T, U>
export function defaultsDeep(target: TUnknownObject, ...sources: TUnknownObject[]): object {
  if (!length(sources)) {
    return target
  }

  for (const source of sources) {
    if (!isPlainObject(source)) {
      continue
    }

    for (const key of keys(source)) {
      const value = source[key]

      if (isPlainObject(value) && isPlainObject(target[key])) {
        defaultsDeep(target[key], value)
      } else if (!(key in target)) {
        target[key] = value
      }
    }
  }

  return target
}

export function setPrototypeOf<T extends object>() {
  return <const P extends RequiredAtLeastOneProperty<T>>(prototype: P & ThisType<T & P>) => {
    return <
      const O extends Omit<T, keyof P> & {
        [K in keyof T as K extends keyof P ? K : never]?: T[K] /* allow reassign props from prototype */
      },
      This extends Assign<T, [P, O]>,
    >(
      obj: O & ThisType<NoInfer<This>>,
    ): NoInfer<This> => proto(obj, prototype) as This
  }
}

export function partialPrototypeOf<T extends object>() {
  return <const P extends RequiredAtLeastOneProperty<T>>(prototype: P & ThisType<Assign<T, P>>) => {
    return <
      const O extends Partial<Omit<T, keyof P>> & {
        [K in keyof T as K extends keyof P ? K : never]?: T[K] /* allow reassign props from prototype */
      },
      This extends Assign<T, [P, O]>,
    >(
      obj: O & ThisType<NoInfer<This>>,
    ): Assign<P, O> => proto(obj, prototype)
  }
}

/**
 * ==========
 * Utils
 * ==========
 */
/***/

export function identity<const T>(arg: T): T {
  return arg
}

export function clone<const T>(arg: T): T {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let clone: any

  if (isPlainObject(arg)) {
    clone = {}
    for (const key in arg) {
      clone[key] = arg[key]
    }

    const pr = proto(arg)
    pr && proto(clone, pr)
  } else if (isArray(arg)) {
    const len = length(arg)
    clone = allocArray(len)

    for (let idx = 0; idx < len; idx++) {
      clone[idx] = arg[idx]
    }

    const pr = proto(arg)
    pr && proto(clone, pr)
  } else {
    clone = arg
  }

  return clone as T
}

export function cloneDeep<const T>(arg: T): T {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let clone: any

  if (isPlainObject(arg)) {
    clone = {}
    for (const key in arg) {
      clone[key] = cloneDeep(arg[key])
    }

    const pr = proto(arg)
    pr && proto(clone, pr)
  } else if (isArray(arg)) {
    const len = length(arg)
    clone = allocArray(len)

    for (let idx = 0; idx < len; idx++) {
      clone[idx] = cloneDeep(arg[idx])
    }

    const pr = proto(arg)
    pr && proto(clone, pr)
  } else {
    clone = arg
  }

  return clone as T
}

export function isEqual(a: unknown, b: unknown): boolean {
  // js2uc-ignore
  if (a === b) {
    return true
  }

  if (isNaN(a) && isNaN(b)) {
    return true
  }

  if (isNumber(a) && isNumber(b)) {
    // js2uc-ignore
    return a == b
  }

  if (type(a) !== type(b)) {
    return false
  }

  if (isArray(a)) {
    assertIs<unknown[]>(b)

    if (proto(a) !== proto(b)) {
      return false
    }

    const lenA = length(a)
    if (lenA != length(b)) {
      return false
    }

    for (let idx = 0; idx < lenA; idx++) {
      if (!isEqual(a[idx], b[idx])) {
        return false
      }
    }

    return true
  } else if (isObject(a)) {
    assertIs<object>(b)

    if (proto(a) !== proto(b)) {
      return false
    }

    const keys1 = keys(a)
    const keys2 = keys(b)

    if (length(keys1) !== length(keys2)) {
      return false
    }

    for (const key of keys1) {
      if (!exists(b, key) || !isEqual(a[key], b[key])) {
        return false
      }
    }

    return true
  }

  return false
}

export function flow<A extends unknown[], R>(f1: (...args: A) => R): (...args: A) => R
export function flow<A extends unknown[], R1, R2>(f1: (...args: A) => R1, f2: (a: R1) => R2): (...args: A) => R2
export function flow<A extends unknown[], R1, R2, R3>(f1: (...args: A) => R1, f2: (a: R1) => R2, f3: (a: R2) => R3): (...args: A) => R3
export function flow<A extends unknown[], R1, R2, R3, R4>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
): (...args: A) => R4
export function flow<A extends unknown[], R1, R2, R3, R4, R5>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
): (...args: A) => R5
export function flow<A extends unknown[], R1, R2, R3, R4, R5, R6>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
): (...args: A) => R6
export function flow<A extends unknown[], R1, R2, R3, R4, R5, R6, R7>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
  f7: (a: R6) => R7,
): (...args: A) => R7
export function flow<A extends unknown[], R1, R2, R3, R4, R5, R6, R7>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
  f7: (a: R6) => R7,
  ...func: Array<(a: unknown) => unknown>
): (...args: A) => unknown
export function flow(...funcs: Array<(...args: unknown[]) => unknown>): (...args: unknown[]) => unknown {
  return function (...args) {
    if (length(funcs) < 2) return null

    let result = call(funcs[0]!, null, null, ...args)

    for (let i = 1, len = length(funcs); i < len; i++) {
      result = call(funcs[i]!, null, null, result)
    }

    return result
  }
}

/**
 * ==============
 * Misc
 * ==============
 */
/***/

const escapeRePattern = /[.*+?^${}()|[\]\\]/g
export function escapeRegex(str: string): string {
  return replace(str, escapeRePattern, '\\$&')
}

export function isNonEmptyArray<T>(arg?: ReadonlyArray<T> | null | undefined | void): arg is NonEmptyArray<T>
export function isNonEmptyArray(arg: unknown): arg is NonEmptyArray {
  return !!arg && length(arg) > 0
}

type TEmptyValue = null | undefined | ''

/**
 * `true` if:
 * - `null`
 * - trimmed string is empty
 * //- array is empty or every item is empty (recursively)
 * //- object is empty or every value is empty (recursively)
 */
export function isEmpty(arg: unknown): arg is TEmptyValue /*| [] | TEmptyValue[] | Record<PropertyKey, TEmptyValue> */ {
  return (
    isNullable(arg) ? true
    : isString(arg) ? !length(trim(arg))
    : false
  )

  // if (isArray(arg)) {
  //   return !length(filter(arg, isEmpty))
  // }

  // if (isObject(arg)) {
  //   return !length(filterObject(arg, (_, value) => isEmpty(value)))
  // }
}

export function isNonEmpty<T>(arg?: T | null | undefined): arg is NonNullable<T> {
  return !isEmpty(arg)
}

type TRenderable = string | number | boolean

export function joinNonEmpty(data: ReadonlyArray<TRenderable | null | undefined>, sep: string): string {
  return join(sep, filter(data, isNonEmpty))
}

export function joinWithEmpty(data: ReadonlyArray<TRenderable | null | undefined>, sep: string): string {
  return join(
    sep,
    map(data, (line) => line ?? ''),
  )
}

export function mapJoin<T>(
  data: ReadonlyArray<T>,
  iteratee: (item: T, idx: number, arr: ReadonlyArray<T>) => TRenderable | null | undefined,
  sep: string,
): string {
  return join(sep, map(data, iteratee))
}

export function mapJoinNonEmpty<T>(
  data: ReadonlyArray<T>,
  iteratee: (item: T, idx: number, arr: ReadonlyArray<T>) => TRenderable | null | undefined,
  sep: string,
): string {
  return join(sep, filter(map(data, iteratee), isNonEmpty))
}
