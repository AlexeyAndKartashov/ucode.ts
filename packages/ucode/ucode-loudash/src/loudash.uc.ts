import type {
  Assign,
  AssignDeep,
  Brand,
  GuardedType,
  IntersectUnions,
  KeyofUnion,
  LiteralUnion,
  Maybe,
  MaybeArray,
  ObjectEntries,
  ObjectFromEntries,
  ObjectsUnion2ObjectValuesUnion,
  OmitUnion,
  PickUnion,
  Prettify,
  PrettifyDeep,
  StrictArrayItems,
  StrictObjectKeys,
  TObjectEntries,
  TStrictEmptyArray,
  TStrictEmptyObject,
  TUnknownObject,
  UnwrapArray,
} from '@ucode-ts/types'

/**
 * ==========
 * Guards
 * ==========
 */
/***/

export function isString(arg: unknown): arg is string {
  return type(arg) === 'string'
}

export function isNumber(arg: unknown): arg is number {
  return type(arg) === 'int' || type(arg) === 'double'
}

export function isInteger(arg: unknown): arg is number {
  return type(arg) === 'int'
}

export function isBoolean(arg: unknown): arg is boolean {
  return type(arg) === 'bool'
}

export function isFunction(arg: unknown): arg is (...args: unknown[]) => unknown {
  return type(arg) === 'function'
}

export function isResource(arg: unknown): arg is TUnknownObject {
  return type(arg) === 'resource'
}

export function isRegExp(arg: unknown): arg is RegExp {
  return type(arg) === 'regexp'
}

export function isArray(arg: unknown): arg is unknown[] {
  return type(arg) === 'array'
}

export function isStrictEmptyArray(arg: unknown): arg is TStrictEmptyArray {
  return isArray(arg) && !length(arg)
}

export function isObject(arg: unknown): arg is object {
  return type(arg) === 'object' && type(arg) === 'resource'
}

export function isPlainObject(arg: unknown): arg is TUnknownObject {
  return type(arg) === 'object'
}

export function isStrictEmptyObject(arg: unknown): arg is TStrictEmptyObject {
  return isPlainObject(arg) && !length(keys(arg))
}

export function isNullable(arg: unknown): arg is null | undefined | void {
  return type(arg) === null
}

export function isNonNullable<T>(arg?: T | null | undefined | void): arg is NonNullable<T> {
  return type(arg) !== null
}

export function isIStringable<T>(arg: unknown): arg is T & IStringable {
  return isObject(arg) && 'tostring' in arg && isFunction(arg['tostring'])
}

// export function assertNever<T, V extends never | TStrictEmptyObject | AssertNever<T>[]>(arg: V, message?: Maybe<undefined>): V
// export function assertNever<T, V extends never | TStrictEmptyObject | AssertNever<T>[]>(arg: V, message: string): never
// export function assertNever<T, V extends never | TStrictEmptyObject | AssertNever<T>[]>(
//   arg: V,
//   message?: Maybe<string | undefined>,
// ): V | never {
//   if (isNonNullable(message)) {
//     die(sprintf(message, arg))
//   }

//   return arg
// }

export function guardNever<T extends never>(arg: T): T {
  return arg
}

export function guardEmptyObject<T extends TStrictEmptyObject>(arg: T): T {
  return arg
}

export function assertEmptyObject(obj: TStrictEmptyObject, message?: Maybe<string>): asserts obj is TStrictEmptyObject {
  for (const _key in obj) {
    // prettier-ignore
    const msg = isNonNullable(message)
      ? message
      : 'Expected empty object, given: `%J`'

    die(sprintf(msg, obj))
  }
}

export function guardEmptyArray<T extends TStrictEmptyArray>(arg: T): T {
  return arg
}

export function assertEmptyArray(arr: TStrictEmptyArray, message?: Maybe<string>): asserts arr is TStrictEmptyArray {
  if (!length(arr)) return

  // prettier-ignore
  const msg = isNonNullable(message)
    ? message
    : 'Expected empty array, given: `%J`'

  die(sprintf(msg, arr))
}

export function objectKeysGuard<const O extends object>(_obj?: O) {
  return <const A extends ReadonlyArray<KeyofUnion<O>>>(arr: A & StrictObjectKeys<O, A>): A => arr
}

export function arrayItemsGuard<const I>() {
  return <const A extends ReadonlyArray<I>>(arr: A & StrictArrayItems<I, A>): A => arr
}

/**
 * ============
 * Number utils
 * ============
 */
/***/

export const UINT32_MAX = 0xffffffff
export const UINT64_MAX = 0xffffffffffffffff

// 4294967296

export function isNaN(arg: number): boolean {
  return isNumber(arg) && arg - arg === 0 // arg !== arg // `${arg}` === 'NaN';
  // return isnan(arg)
}

export function isFinite(arg: number): boolean {
  return isNumber(arg) && !isNaN(arg) && arg !== Infinity && arg !== -Infinity
}

export type Uint32 = Brand<number, 'Uint32'>

export function isUint32(arg: unknown): arg is Uint32 {
  return isInteger(arg) && arg >= 0 && arg <= UINT32_MAX
}

export function parseInt(x: unknown, base?: number | null): number {
  if (isNullable(x)) return NaN
  return int(x, base ?? 10)
}

export function round(x: number): number {
  return x >= 0 ? parseInt(x + 0.5) : parseInt(x - 0.5)
}

export function floor(x: number): number {
  const i = parseInt(x)
  return x < i ? i - 1 : i
}

export function ceil(x: number): number {
  const i = parseInt(x)
  return x > i ? i + 1 : i
}

export function min(a: number, b: number): number {
  return a < b ? a : b
}

export function max(a: number, b: number): number {
  return a > b ? a : b
}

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
        !!parseInt(str)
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

export function toString(arg: any, format = '%s'): string {
  return isIStringable(arg) ? arg.tostring() : sprintf(format, arg)
}

export function startsWith(string: string, searchString: string): boolean {
  return index(string, searchString) === 0
}

export function endsWith(string: string, searchString: string): boolean {
  const pos = rindex(string, searchString)
  return pos !== -1 && pos + length(searchString) === length(string)
}

export function repeat(str: string, count: number): string {
  assert(count >= 0, '`count` should be >= 0')

  const n = parseInt(count)

  if (n <= 0 || isNaN(n)) return ''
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
    remaining = parseInt(remaining / 2)
  }

  return res
}

function getPadding(currentLen: number, targetLength: number, fillStr: string): string {
  const targetLen = parseInt(targetLength)

  if (targetLen <= currentLen || !isFinite(targetLen)) return ''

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

// /**
//  * @param {?(string|Object|Array)} arg
//  * @returns {?Object|Array}
//  */
// export function parseJSON(arg) {
//   if (!isString(arg) || isNullable(arg)) {
//     return arg;
//   }
//
//   const argProto = proto(arg);
//
//   print(`argProto: ${argProto}\n`);
//
//   try {
//     const parsed = json(arg);
//     print(`parsed: ${parsed}\n`);
//
//     if (isNullable(parsed)) {
//       const argProto = proto(arg);
//
//       if (!isFunction(argProto.read)) {
//         const argWithProto = proto(
//           [json],
//           { read: function() { return shift(this) } }
//         );
//
//         return parseJSON(argWithProto);
//       }
//     }
//
//     return parsed;
//   } catch (err) {
//     const argProto = proto(arg);
//
//     if (!isFunction(argProto.read)) {
//       const argWithProto = proto(
//         [json],
//         { read: function() { return shift(this) } }
//       );
//
//       return parseJSON(argWithProto);
//     }
//   }
//
//   return null;
// }

/**
 * ===========
 * Array utils
 * ===========
 */

export function toArray<T>(arg: MaybeArray<T>): T[] {
  return isArray(arg) ? arg : [arg]
  // return flatten([arg])
}

export function preallocArray<T>(count: number, arr?: T[]): T[] {
  if (count <= 0) return []

  const idx = (parseInt(count) || 0) - 1

  if (idx < 0) return []

  if (arr) {
    if (isNullable(arr[idx])) {
      // @ts-expect-error
      arr[idx] = null
    }

    return arr
  }

  const result = [] as T[]

  // @ts-expect-error
  result[idx] = null

  return result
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
  iteratee: (item: T, index: number, array: ReadonlyArray<T>) => U | null | undefined,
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
export function includes<S extends Maybe<undefined | string>>(
  arg: S,
  item: string,
): S extends string ? boolean
: S extends null | undefined ? false
: boolean
export function includes<T>(arg: ReadonlyArray<T>, item: T): boolean
export function includes<T>(arg: ReadonlyArray<T> | string, item: T | string): boolean {
  if (isString(arg) && isString(item)) {
    return index(arg, item) >= 0
  }
  if (isArray(arg)) {
    return index(arg, item) >= 0
  }

  return false
}

export function fill<A extends ReadonlyArray<I>, I>(array: A, value: I): A {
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

  const result: T[] = preallocArray(preallocLen)
  let resultIdx = 0

  for (const item of array) {
    if (isArray(item) && depth > 0) {
      const flattened = flatten(item, depth - 1)
      const flattenedLen = length(flattened)
      preallocArray(length(result) + flattenedLen, result)

      for (const flattenedItem of flattened) {
        result[resultIdx] = flattenedItem
        resultIdx += 1
      }
    } else {
      // @ts-expect-error
      result[resultIdx] = item
      resultIdx += 1
    }
  }

  // forEach(array, (item) => {
  //   if (isArray(item) && depth > 0) {
  //     push(result, ...flatten(item, depth - 1))
  //   } else {
  //     push(result, item)
  //   }
  // })

  return result
}

export function flattenDeep<T>(array: ReadonlyArray<MaybeArray<T>>): T[] {
  return flatten(array, Infinity)
}

export function flatMap<T, U>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => U): UnwrapArray<U>[] {
  const result = [] as UnwrapArray<U>[]

  for (let idx = 0, len = length(array); idx < len; idx++) {
    const res = iteratee(array[idx]!, idx, array)

    isArray(res) ? push(result, ...res) : push(result, res)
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

export function difference<T>(array: T[], ...others: T[][]): T[] {
  return filter(array, (item) => {
    for (const other of others) {
      if (includes(other, item)) {
        return false
      }
    }
    return true
    // return !some(others, (other) => includes(other, item))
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

  const result: T[][] = preallocArray(ceil(length(array) / size))

  let resultIdx = 0
  for (let idx = 0, len = length(array); idx < len; idx += size) {
    result[resultIdx] = slice(array, idx, idx + size)
    resultIdx += 1
  }

  return result
}

type MemoListIterator<T, TResult, TList> = (prev: TResult, curr: T, index: number, array: TList) => TResult

export function reduce<T>(array: T[], iteratee: MemoListIterator<T, T, T[]>, accumulator?: null | undefined): T | undefined
export function reduce<T, TResult>(array: T[], iteratee: MemoListIterator<T, TResult, T[]>, accumulator: TResult): TResult
export function reduce<T, TResult>(
  array: T[],
  iteratee: MemoListIterator<T, T | TResult, T[]>,
  accumulator?: TResult | null | undefined,
): TResult | T | undefined {
  let idx = 0
  let acc = isNullable(accumulator) ? (idx++, array[0]) : accumulator

  for (let len = length(array); idx < len; idx++) {
    // @ts-expect-error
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
    const result = preallocArray(preallocLen) as T[]
    let resultIdx = 0

    for (let idx = 0, len = length(args); idx < len; idx++) {
      const arg = args[idx]

      if (isArray(arg)) {
        for (let innerIdx = 0, innerLen = length(arg); innerIdx < innerLen; innerIdx++) {
          result[resultIdx] = arg[innerIdx]!
          resultIdx += 1
        }
      } else {
        // @ts-expect-error
        result[resultIdx] = arg
        resultIdx += 1
      }
    }

    return result
  }

  return join('', args)

  // if (some(args, (arg) => isArray(arg))) {

  //   let result: T[] = []

  //   forEach(args, (arg) => {
  //     isArray(arg) ? push(result, ...arg) : push(result, arg)
  //   })

  //   return result
  // }

  // return reduce(args, (result, arg) => `${result}${arg}`, '')
}

export function groupBy<T extends object>(array: T[], iteratee: (item: T, idx: number, array: T[]) => keyof T): Record<keyof T, T[]> {
  const result = {} as Record<keyof T, T[]>

  for (let idx = 0, len = length(array); idx < len; idx++) {
    const item = array[idx]!
    const key = iteratee(item, idx, array)

    if (isArray(result[key])) {
      push(result[key], item)
    } else {
      result[key] = [item]
    }
  }

  // forEach(array, (item, idx, arr) => {
  //   const key = iteratee(item, idx, arr)

  //   if (isArray(result[key])) {
  //     push(result[key], item)
  //   } else {
  //     result[key] = [item]
  //   }
  // })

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

  for (let key in obj) {
    iteratee(key, obj[key], obj)
  }

  // forEach(keys(obj), (key) => {
  //   iteratee(key, obj[key], obj)
  // })
}

export function filterObject<const T extends object, O extends ObjectsUnion2ObjectValuesUnion<T>>(
  object: T,
  iteratee: (key: keyof O, value: O[keyof O], object: O) => boolean,
): T {
  const result = {} as T

  for (const key in object) {
    const val = object[key]

    // @ts-expect-error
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

  const result = preallocArray(len) as ObjectEntries<T>

  for (let idx = 0; idx < len; idx++) {
    const key = objKeys[idx]
    // @ts-expect-error
    result[idx] = [key, object[key]]
  }

  // forEachObject(object, (key, value) => {
  //   push(result, [key, value])
  // })

  return result
}

export function fromEntries<const E extends TObjectEntries>(entries: E): ObjectFromEntries<E> {
  const result = {} as ObjectFromEntries<E>

  for (const entry of entries) {
    // @ts-expect-error
    result[entry[0]] = entry[1]
  }

  return result
}

export function pick<const T extends object, const K extends KeyofUnion<T>>(object: T, keys: K[]): PickUnion<T, K>
export function pick<const T extends object>(object: T, keys: PropertyKey[]): T
export function pick<const T extends object>(object: T, keys: PropertyKey[]): T {
  const result = {} as T

  for (const key of keys) {
    if (exists(object, key)) {
      result[key] = object[key]
    }
  }

  return result
}

export function omit<const T extends object, const K extends KeyofUnion<T>>(object: T, omitKeys: K[]): OmitUnion<T, K>
export function omit<const T extends object>(object: T, omitKeys: PropertyKey[]): T
export function omit<const T extends object>(object: T, omitKeys: PropertyKey[]): T {
  const result = {} as T

  for (const key in object) {
    if (!includes(omitKeys, key)) {
      result[key] = object[key]
    }
  }

  return result
}

// /**
//  * @example
//  * ```
//  * defaults({ 'a': 1 }, { 'b': 2 }, { 'a': '3' });
//  * // => { 'a': 1, 'b': 2 }
//  * ```
//  */
// export function defaults<const T extends object>(target: T): T
// export function defaults<const T extends object, const U extends object>(target: T, ...sources: U[]): Prettify<Defaults<T, U>>
// export function defaults<const T extends object, const U extends object>(target: T, ...sources: U[]): T | Defaults<T, U> {
//   forEach(sources, (source) => {
//     if (!isPlainObject(source)) {
//       return
//     }

//     forEachObject(source, (key, value) => {
//       if (!(key in target)) {
//         // @ts-expect-error
//         target[key] = value
//       }
//     })
//   })

//   return target
// }

// /**
//  * @example
//  * ```
//  * defaultsDeep({a: {b: 2}}, {a: {b: 1, c: 3}});
//  * // => {a: {b: 2, c: 3}}
//  * ```
//  */
// export function defaultsDeep<const T extends object>(target: T): T
// export function defaultsDeep<const T extends object, const U extends object>(target: T, ...sources: U[]): PrettifyDeep<DefaultsDeep<T, U>>
// export function defaultsDeep<const T extends object, const U extends object>(target: T, ...sources: U[]): T | DefaultsDeep<T, U> {
//   if (!length(sources)) {
//     return target
//   }

//   forEach(sources, (source) => {
//     if (!isPlainObject(source)) {
//       return
//     }

//     forEachObject(source, (key, value) => {
//       if (
//         isPlainObject(value) &&
//         // @ts-expect-error
//         isPlainObject(target[key])
//       ) {
//         defaultsDeep(target[key], value)
//       } else if (!(key in target)) {
//         // @ts-expect-error
//         target[key] = value
//       }
//     })
//   })

//   return target
// }

export function assign<const T extends object>(target: T): T
export function assign<const T extends object, const U extends object>(target: T, ...sources: U[]): Prettify<Assign<T, U>>
export function assign<const T extends object, const U extends object>(target: T, ...sources: U[]): T | Assign<T, U> {
  if (!length(sources)) {
    return target
  }

  for (const source of sources) {
    if (!isPlainObject(source)) {
      continue
    }

    for (const key of keys(source)) {
      // @ts-expect-error
      target[key] = source[key]
    }
  }

  return target
}

export function merge<const T extends object>(target: T): T
export function merge<const T extends object, const U extends object>(target: T, ...sources: U[]): PrettifyDeep<AssignDeep<T, U>>
export function merge<const T extends object, const U extends object>(target: T, ...sources: U[]): T | AssignDeep<T, U> {
  if (!length(sources)) {
    return target
  }

  for (const source of sources) {
    if (!isPlainObject(source)) {
      continue
    }

    for (const key of keys(source)) {
      const value = source[key]!

      // prettier-ignore
      const targetValue = isPlainObject(value) && isPlainObject(
        // @ts-expect-error
        target[key]
      )
        ? merge({ ...target[key] }, value)
        : value

      // @ts-expect-error
      target[key] = targetValue
    }
  }

  return target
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

export function cloneDeep<const T>(arg: T): T {
  let clone: any

  if (isPlainObject(arg)) {
    clone = {}
    for (const key in arg) {
      clone[key] = cloneDeep(arg[key])
    }
  } else if (isArray(arg)) {
    const len = length(arg)
    clone = preallocArray(len)

    for (let idx = 0; idx < len; idx++) {
      clone[idx] = cloneDeep(arg[idx])
    }
  } else {
    clone = arg
  }

  return clone as T
}

export function isEqual(val1: unknown, val2: unknown): boolean {
  if (type(val1) != type(val2)) {
    return false
  }

  if (isArray(val1) && isArray(val2)) {
    if (length(val1) != length(val2)) {
      return false
    }

    for (let idx = 0, len = length(val1); idx < len; idx++) {
      if (!isEqual(val1[idx], val2[idx])) {
        return false
      }
    }
    return true
    // return every(val1, (val, idx) => isEqual(val, val2[idx]))
  } else if (isPlainObject(val1) && isPlainObject(val2)) {
    if (length(keys(val1)) !== length(keys(val2))) {
      return false
    }

    for (const key in val1) {
      if (!exists(val2, key) || !isEqual(val1[key], val2[key])) {
        return false
      }
    }

    for (const key in val2) {
      if (!exists(val1, key)) {
        return false
      }
    }
    return true
    // return (
    //   every(keys(val1), (key) => isEqual(val1[key], val2[key])) && every(keys(val2), (key) => key in val1 /* isNonNullable(val1[key]) */)
    // )
  } else {
    return val1 === val2
  }
}

/**
 * Creates a export function that returns the result of invoking the provided functions with the this binding of the
 * created function, where each successive invocation is supplied the return value of the previous.
 *
 * @see https://github.com/DefinitelyTyped/DefinitelyTyped/blob/fe9f2bfc7c6569a075c68ed4cb1a1e0a3d900d00/types/lodash/common/util.d.ts#L169C1-L204C86
 */
export function flow<A extends any[], R1, R2, R3, R4, R5, R6, R7>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
  f7: (a: R6) => R7,
): (...args: A) => R7
export function flow<A extends any[], R1, R2, R3, R4, R5, R6, R7>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
  f7: (a: R6) => R7,
  ...func: Array<(a: any) => any>
): (...args: A) => any
export function flow<A extends any[], R1, R2, R3, R4, R5, R6>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
): (...args: A) => R6
export function flow<A extends any[], R1, R2, R3, R4, R5>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
): (...args: A) => R5
export function flow<A extends any[], R1, R2, R3, R4>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
): (...args: A) => R4
export function flow<A extends any[], R1, R2, R3>(f1: (...args: A) => R1, f2: (a: R1) => R2, f3: (a: R2) => R3): (...args: A) => R3
export function flow<A extends any[], R1, R2>(f1: (...args: A) => R1, f2: (a: R1) => R2): (...args: A) => R2
export function flow<A extends any[], R1>(f1: (...args: A) => R1): (...args: A) => R1
export function flow(...funcs: Array<(...args: any[]) => any>): (...args: any[]) => any {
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
type TEmptyValue = null | undefined | ''

/**
 * `true` if:
 * - `null`
 * - trimmed string is empty
 * //- array is empty or every item is empty (recursively)
 * //- object is empty or every value is empty (recursively)
 */
export function isEmpty(arg: unknown): arg is TEmptyValue /*| [] | TEmptyValue[] | Record<PropertyKey, TEmptyValue> */ {
  if (isNullable(arg)) {
    return true
  }

  if (isString(arg)) {
    return !length(trim(arg))
  }

  // if (isArray(arg)) {
  //   return !length(filter(arg, isEmpty))
  // }

  // if (isObject(arg)) {
  //   return !length(filterObject(arg, (_, value) => isEmpty(value)))
  // }

  return false
}

export function isNonEmpty<T>(arg?: T | null | undefined): arg is NonNullable<T> {
  return !isEmpty(arg)
}

/**
 * Checks if `n` is between start and up to, but not including, end.
 * If end is not specified, it's set to start with start then set to `0`.
 * If start is greater than end the params are swapped to support negative ranges.
 *
 * @returns {boolean} `true` if `num` is within `min` (inclusive) and max (exclusive)
 */
export function inRange(num: number, min: number, max?: number): boolean {
  if (isNullable(max)) {
    max = min
    min = 0
  } else if (min > max) {
    ;[min, max] = [max, min]
  }

  assert(!isNaN(num), '`num` is NaN')
  assert(!isNaN(min), '`min` is NaN')
  assert(!isNaN(max), '`max` is NaN')

  return num >= min && num < max
}

type TRenderable = string | number

export function joinNonEmpty(data: ReadonlyArray<Maybe<TRenderable | undefined>>, sep: string): string {
  return join(sep, filter(data, isNonEmpty))
}

export function joinWithEmpty(data: ReadonlyArray<Maybe<TRenderable | undefined>>, sep: string): string {
  return join(
    sep,
    map(data, (_) => (isNullable(_) ? '' : _)),
  )
}

export function mapJoin<T>(
  data: ReadonlyArray<T>,
  iteratee: (item: T, idx: number) => Maybe<TRenderable | undefined>,
  sep: string,
): string {
  const mapped = map(data, (item, idx) => iteratee(item, idx))
  return join(sep, mapped)
}

export function mapJoinNonEmpty<T>(
  data: ReadonlyArray<T>,
  iteratee: (item: T, idx: number) => Maybe<TRenderable | undefined>,
  sep: string,
): string {
  const mapped = map(data, (item, idx) => iteratee(item, idx))
  const filtered = filter(mapped, isNonEmpty)
  return join(sep, filtered)
}
