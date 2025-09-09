import { isnan } from 'math'
import type { MaybeArray } from '~tsutils'
import type { TShape } from 'tsutils'

/**
 * ==========
 * Lang utils
 * ==========
 */

function isString(arg: unknown): arg is string {
  return type(arg) === 'string'
}

function isFunction(arg: unknown): arg is Function {
  return type(arg) === 'function'
}

function isArray(arg: unknown): arg is unknown[] {
  return type(arg) === 'array'
}

function isObject(arg: unknown): arg is TShape {
  return type(arg) === 'object'
}
function isError(arg: unknown): arg is Error {
  return isObject(arg) && arg['type'] === 'Error' && isString(arg['message'])
}

function isNumber(arg: unknown): arg is number {
  return type(arg) === 'int' || type(arg) === 'double'
}

function isInteger(arg: unknown): arg is number {
  return type(arg) === 'int'
}

function isNaN(arg: number): boolean {
  return isnan(arg)
  // return isNumber(arg) && arg !== arg; // `${arg}` === 'NaN';
}

function isFinite(arg: number): boolean {
  // Infinity === 1e309
  return isNumber(arg) && arg !== Infinity && arg !== -Infinity
}

function isNullable(arg: unknown): arg is null | undefined {
  return type(arg) === null
}

function isNonNullable<T>(arg?: T | null | undefined): arg is T {
  return type(arg) !== null
}

function parseInt(x: number, base?: number): number {
  return int(x, base)
}

function deepClone<T>(arg: T): T {
  let clone: any

  if (isObject(arg)) {
    clone = {}
    for (let key in keys(arg)) {
      clone[key] = deepClone(arg[key])
    }
  } else if (isArray(arg)) {
    clone = []
    for (let item in arg) {
      push(clone, deepClone(item))
    }
  } else {
    clone = arg
  }

  return clone
}

// /**
//  * @param {?(string|Object|Array)} arg
//  * @returns {?Object|Array}
//  */
// function parseJSON(arg) {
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

/**
 * Iterate through array
 */
function forEach<T>(array: T[], iteratee: (item: T, index: number, array: T[]) => void): void {
  for (let idx = 0; idx < length(array); idx++) {
    const item = array[idx]

    iteratee(item!, idx++, array)
  }
}

/**
 * Return true if **any** element of array is truthy
 */
function some<T>(array: T[], iteratee: (item: T, index: number, array: T[]) => boolean): boolean {
  for (let idx = 0; idx < length(array); idx++) {
    const item = array[idx]

    if (iteratee(item!, idx++, array)) {
      return true
    }
  }

  return false
}

/**
 * Return true if **all** elements of array is truthy
 */
function every<T>(array: T[], iteratee: (item: T, index: number, array: T[]) => boolean): boolean {
  for (let idx = 0; idx < length(array); idx++) {
    const item = array[idx]

    if (!iteratee(item!, idx++, array)) {
      return false
    }
  }

  return true
}

/**
 * Check exists item in array or substring in string
 */
function includes<T>(arg: T[], item: T): boolean
function includes(arg: string, item: string): boolean
function includes<T>(arg: T[] | string, item: T | string): boolean {
  return index(arg, item) >= 0
}

function concat(...args: Array<string | number>): string
function concat<T>(...args: Array<MaybeArray<T>>): T[]
function concat<T>(...args: Array<MaybeArray<T> | string | number>): T[] | string {
  if (some(args, (arg) => isArray(arg))) {
    let result: T[] = []

    forEach(args, (arg) => {
      isArray(arg) ? push(result, ...arg) : push(result, arg)
    })

    return result
  }

  return reduce(args, (result, arg) => result + arg, '')
}

function flatten<T>(array: Array<MaybeArray<T>>, depth: number = 1): T[] {
  const result: T[] = []

  forEach(array, (item) => {
    if (isArray(item) && depth > 0) {
      const flattened = flatten(item, depth - 1)

      forEach(flattened, (itemFlattened) => push(result, itemFlattened))
    } else {
      push(result, item)
    }
  })

  return result
}

function intersect<T>(...arrays: T[][]): T[] {
  if (!length(arrays)) return []

  let result = arrays[0] ?? []

  for (let i = 1; i < length(arrays); i++) {
    result = filter(result, (item) => includes(arrays[i] ?? [], item))
  }

  return uniq(result)
}

function difference<T>(array: T[], ...others: T[][]): T[] {
  return filter(array, (item) => {
    return !some(others, (other) => includes(other, item))
  })
}

function without<T>(array: T[], ...items: T[]): T[] {
  return filter(array, (item) => !includes(items, item))
}

/**
 * @example
 * ```
 * const nums = [1, 2, 3, 4, 5, 6, 7, 8];
 * chunk(nums, 3); // [[1, 2, 3], [4, 5, 6], [7, 8]]
 * ```
 */
function chunk<T>(array: T[], size: number): T[][] {
  const result: T[][] = []

  if (size <= 0) return result

  for (let i = 0; i < length(array); i += size) {
    push(result, slice(array, i, i + size))
  }

  return result
}

type MemoListIterator<T, TResult, TList> = (prev: TResult, curr: T, index: number, array: TList) => TResult

function reduce<T>(array: T[], iteratee: MemoListIterator<T, T, T[]>, accumulator?: null | undefined): T | undefined
function reduce<T, TResult>(array: T[], iteratee: MemoListIterator<T, TResult, T[]>, accumulator: TResult): TResult
function reduce<T, TResult>(
  array: T[],
  iteratee: MemoListIterator<T, T | TResult, T[]>,
  accumulator?: TResult | null | undefined,
): TResult | T | undefined {
  let idx = 0
  let acc = isNullable(accumulator) ? (idx++, array[0]) : accumulator

  for (; idx < length(array); idx++) {
    const item = array[idx]!

    acc = iteratee(acc!, item, idx, array)
  }

  return acc
}

/**
 * ============
 * Object utils
 * ============
 */
/***/

function forEachObject<T extends TShape>(object: T, iteratee: (key: keyof T, value: T[keyof T], object: T) => void): void {
  forEach(keys(object), (key: keyof T) => {
    iteratee(key, object[key], object)
  })
}

function filterObject<T extends TShape>(object: T, iteratee: (key: keyof T, value: T[keyof T], object: T) => boolean): T {
  const filtered: TShape = {}

  forEachObject(object, (key, value) => {
    if (iteratee(key, value, object)) {
      filtered[key] = value
    }
  })

  return filtered as T
}

function mapObject<T extends TShape, U>(object: T, iteratee: (key: keyof T, value: T[keyof T], object: T) => U): TShape<U> {
  const result: TShape<U> = {}

  forEachObject(object, (key) => {
    result[key] = iteratee(key, object[key], object)
  })

  return result
}

function entries<T extends TShape, K extends keyof T>(object: T): Array<[K, T[K]]> {
  const result: Array<[K, T[K]]> = []

  forEachObject(object, (key, value) => {
    push(result, [key, value])
  })

  return result
}

function fromEntries<K extends PropertyKey, V>(entries: Array<[K, V]>): Record<K, V> {
  const result = {} as Record<K, V>

  forEach(entries, (entry) => {
    result[entry[0]] = entry[1]
  })

  return result
}

function pick<T extends TShape, K extends keyof T>(object: T, ...keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>

  forEach(keys, (key) => {
    if (exists(object, key)) {
      result[key] = object[key]
    }
  })

  return result
}

function omit<T extends TShape, K extends keyof T>(object: T, ...omitKeys: K[]): Omit<T, K> {
  const result: TShape = {}

  forEachObject(object, (key) => {
    if (!includes(omitKeys, key)) {
      result[key] = object[key]
    }
  })

  return result as Omit<T, K>
}

function groupBy<T extends TShape<unknown>>(array: T[], iteratee: (item: T, idx: number, array: T[]) => keyof T): Record<keyof T, T[]> {
  const result = {} as Record<keyof T, T[]>

  forEach(array, (item, idx, arr) => {
    const key = iteratee(item, idx, arr)

    if (isArray(result[key])) {
      push(result[key], item)
    } else {
      result[key] = [item]
    }
  })

  return result
}

/**
 * @example
 * ```
 * defaults({ 'a': 1 }, { 'b': 2 }, { 'a': 3 });
 * // => { 'a': 1, 'b': 2 }
 * ```
 * @todo return type
 */
function defaults<T extends TShape, U extends TShape>(target: T, ...sources: U[]): T & Omit<U, keyof T>
function defaults<T extends TShape>(target: T): T
function defaults<T extends TShape, U extends TShape>(target: T, ...sources: U[]): (T & Omit<U, keyof T>) | T {
  if (!length(sources)) {
    return target
  }

  for (let source in sources) {
    if (!isObject(source)) {
      continue
    }

    for (let key in keys(source)) {
      if (isNullable(target[key])) {
        target[key] = source[key]
      }
    }
  }

  return target
}

const qwe = defaults({ asd: 123 }, {})

/**
 * @example
 * ```
 * defaultsDeep({a: {b: 2}}, {a: {b: 1, c: 3}});
 * // => {a: {b: 2, c: 3}}
 * ```
 * @todo return type
 */
function defaultsDeep<T extends TShape, U extends TShape>(target: T, ...sources: U[]): T & U
function defaultsDeep<T extends TShape>(target: T): T
function defaultsDeep<T extends TShape, U extends TShape>(target: T, ...sources: U[]): (T & U) | T {
  if (!length(sources)) return target

  for (let source in sources) {
    if (!isObject(source)) {
      continue
    }

    for (let key in keys(source)) {
      if (isObject(source[key]) && isObject(target[key])) {
        defaultsDeep(target[key], source[key])
      } else if (isNullable(target[key])) {
        target[key] = source[key]
      }
    }
  }

  return target
}

function merge<T extends TShape, U extends TShape>(target: T, ...sources: U[]): T & U
function merge<T extends TShape>(target: T): T
function merge<T extends TShape, U extends TShape>(target: T, ...sources: U[]): (T & U) | T {
  if (!length(sources)) return target

  for (let source in sources) {
    if (!isObject(source)) continue

    for (let key in keys(source)) {
      if (isObject(source[key]) && isObject(target[key])) {
        target[key] = merge({ ...target[key] }, source[key])
      } else {
        target[key] = source[key]
      }
    }
  }

  return target
}

/**
 * ==============
 * String utils
 * ==============
 */
/***/

function startsWith(string: string, searchString: string): boolean {
  // if (!isString(string) || !isString(string)) {
  //   return null;
  // }
  return index(string, searchString) === 0
}

function endsWith(string: string, searchString: string): boolean {
  // if (!isString(string) || !isString(string)) {
  //   return null;
  // }
  return rindex(string, searchString) + length(searchString) === length(string)
}

/**
 * ==============
 * Misc
 * ==============
 */
/***/

/**
 * `true` if:
 * - `null`
 * - trimmed string is empty
 * - array is empty or every item is empty (recursively)
 * - object is empty or every value is empty (recursively)
 */
function isEmpty(arg: unknown): boolean {
  if (isNullable(arg)) return true

  if (isString(arg)) {
    return !length(trim(arg))
  }

  if (isArray(arg)) {
    return !length(filter(arg, isEmpty))
  }

  if (isObject(arg)) {
    return !length(filterObject(arg, (_key, value) => isEmpty(value)))
  }

  return false
}

/**
 * ==============
 * Function utils
 * ==============
 */
/***/

/**
 * Creates a function that returns the result of invoking the provided functions with the this binding of the
 * created function, where each successive invocation is supplied the return value of the previous.
 *
 * @see https://github.com/DefinitelyTyped/DefinitelyTyped/blob/fe9f2bfc7c6569a075c68ed4cb1a1e0a3d900d00/types/lodash/common/util.d.ts#L169C1-L204C86
 */
function flow<A extends any[], R1, R2, R3, R4, R5, R6, R7>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
  f7: (a: R6) => R7,
): (...args: A) => R7
function flow<A extends any[], R1, R2, R3, R4, R5, R6, R7>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
  f7: (a: R6) => R7,
  ...func: Array<MaybeArray<(a: any) => any>>
): (...args: A) => any
function flow<A extends any[], R1, R2, R3, R4, R5, R6>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
  f6: (a: R5) => R6,
): (...args: A) => R6
function flow<A extends any[], R1, R2, R3, R4, R5>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
  f5: (a: R4) => R5,
): (...args: A) => R5
function flow<A extends any[], R1, R2, R3, R4>(
  f1: (...args: A) => R1,
  f2: (a: R1) => R2,
  f3: (a: R2) => R3,
  f4: (a: R3) => R4,
): (...args: A) => R4
function flow<A extends any[], R1, R2, R3>(f1: (...args: A) => R1, f2: (a: R1) => R2, f3: (a: R2) => R3): (...args: A) => R3
function flow<A extends any[], R1, R2>(f1: (...args: A) => R1, f2: (a: R1) => R2): (...args: A) => R2
function flow(...funcs: Array<MaybeArray<(...args: any[]) => any>>): (...args: any[]) => any {
  return function (...args) {
    if (length(funcs) === 0) return null

    // @ts-expect-error
    let result = call(funcs[0], null, ...args)

    for (let i = 1; i < length(funcs); i++) {
      // @ts-expect-error
      result = call(funcs[i], null, null, result)
    }

    return result
  }
}

/**
 * @description Placeholder variable
 */
type __ = object & {
  __brand?: 'placeholder'
}

const _: __ = {}

/**
 * @see https://github.com/DefinitelyTyped/DefinitelyTyped/blob/fe9f2bfc7c6569a075c68ed4cb1a1e0a3d900d00/types/lodash/common/function.d.ts#L649C1-L670C25
 */
// type Function0<R> = () => R
type Function1<T1, R> = (t1: T1) => R
type Function2<T1, T2, R> = (t1: T1, t2: T2) => R
type Function3<T1, T2, T3, R> = (t1: T1, t2: T2, t3: T3) => R
type Function4<T1, T2, T3, T4, R> = (t1: T1, t2: T2, t3: T3, t4: T4) => R
function partial<T1, T2, R>(func: Function2<T1, T2, R>, plc1: __, arg2: T2): Function1<T1, R>
function partial<T1, T2, R>(func: Function2<T1, T2, R>, arg1: T1, plc2: __): Function1<T1, R>
function partial<T1, T2, T3, R>(func: Function3<T1, T2, T3, R>, plc1: __, arg2: T2): Function2<T1, T3, R>
function partial<T1, T2, T3, R>(func: Function3<T1, T2, T3, R>, plc1: __, plc2: __, arg3: T3): Function2<T1, T2, R>
function partial<T1, T2, T3, R>(func: Function3<T1, T2, T3, R>, arg1: T1, plc2: __, arg3: T3): Function1<T2, R>
function partial<T1, T2, T3, R>(func: Function3<T1, T2, T3, R>, plc1: __, arg2: T2, arg3: T3): Function1<T1, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, plc1: __, arg2: T2): Function3<T1, T3, T4, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, plc1: __, plc2: __, arg3: T3): Function3<T1, T2, T4, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, arg1: T1, plc2: __, arg3: T3): Function2<T2, T4, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, plc1: __, arg2: T2, arg3: T3): Function2<T1, T4, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, plc1: __, plc2: __, plc3: __, arg4: T4): Function3<T1, T2, T3, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, arg1: T1, plc2: __, plc3: __, arg4: T4): Function2<T2, T3, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, plc1: __, arg2: T2, plc3: __, arg4: T4): Function2<T1, T3, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, arg1: T1, arg2: T2, plc3: __, arg4: T4): Function1<T3, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, plc1: __, plc2: __, arg3: T3, arg4: T4): Function2<T1, T2, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, arg1: T1, plc2: __, arg3: T3, arg4: T4): Function1<T2, R>
function partial<T1, T2, T3, T4, R>(func: Function4<T1, T2, T3, T4, R>, plc1: __, arg2: T2, arg3: T3, arg4: T4): Function1<T1, R>
function partial<TS extends any[], R>(func: (...ts: TS) => R): (...ts: TS) => R
function partial<TS extends any[], T1, R>(func: (t1: T1, ...ts: TS) => R, arg1: T1): (...ts: TS) => R
function partial<TS extends any[], T1, T2, R>(func: (t1: T1, t2: T2, ...ts: TS) => R, t1: T1, t2: T2): (...ts: TS) => R
function partial<TS extends any[], T1, T2, T3, R>(func: (t1: T1, t2: T2, t3: T3, ...ts: TS) => R, t1: T1, t2: T2, t3: T3): (...ts: TS) => R
function partial<TS extends any[], T1, T2, T3, T4, R>(
  func: (t1: T1, t2: T2, t3: T3, t4: T4, ...ts: TS) => R,
  t1: T1,
  t2: T2,
  t3: T3,
  t4: T4,
): (...ts: TS) => R
function partial(func: Function, ...args: any[]) {
  return function (...invokeArgs: any[]) {
    let invokeArgIndex = 0
    const finalArgs: any[] = []

    for (let i = 0; i < length(args); i++) {
      const arg = args[i]
      if (arg === _) {
        push(finalArgs, invokeArgIndex < length(invokeArgs) ? invokeArgs[invokeArgIndex++] : null)
      } else {
        push(finalArgs, arg)
      }
    }

    // while (invokeArgIndex < length(invokeArgs)) {
    //   push(finalArgs, invokeArgs[invokeArgIndex++]);
    // }

    // @ts-expect-error
    return call(func, null, null, ...finalArgs)
  }
}

export {
  isString,
  isFunction,
  isArray,
  isObject,
  isNullable,
  isNonNullable,
  isError,
  isNumber,
  isInteger,
  isNaN,
  isFinite,
  parseInt,
  deepClone,
  // parseJSON,
  includes,
  concat,
  flatten,
  intersect,
  difference,
  without,
  chunk,
  forEach,
  some,
  every,
  reduce,
  forEachObject,
  filterObject,
  mapObject,
  entries,
  fromEntries,
  pick,
  omit,
  groupBy,
  defaults,
  defaultsDeep,
  merge,
  startsWith,
  endsWith,
  isEmpty,
  flow,
  _,
  partial,
}
