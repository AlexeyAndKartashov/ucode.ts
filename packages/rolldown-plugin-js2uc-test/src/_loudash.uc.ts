// import type {
//   AssertNever,
//   GuardedType,
//   IntersectUnions,
//   KeyofUnion,
//   LiteralUnion,
//   Maybe,
//   MaybeArray,
//   ObjectEntries,
//   ObjectFromEntries,
//   ObjectsUnion2ObjectValuesUnion,
//   OmitUnion,
//   PickUnion,
//   TStrictEmptyObject,
//   TUnknownObject,
//   UnwrapArray,
// } from 'ucode-tsutils'

/**
 * ==========
 * Lang utils
 * ==========
 */
/***/

export function isString(arg: unknown): arg is string {
  return type(arg) === 'string'
}

// export function isBoolean(arg: unknown): arg is boolean {
//   return type(arg) === 'bool'
// }

// export function isFunction(arg: unknown): arg is Function {
//   return type(arg) === 'function'
// }

// export function isArray(arg: unknown): arg is unknown[] {
//   return type(arg) === 'array'
// }

// export function isObject(arg: unknown): arg is object {
//   return type(arg) === 'object'
// }

// export function isPlainObject(arg: unknown): arg is TUnknownObject {
//   return type(arg) === 'object'
// }

// export function isNumber(arg: unknown): arg is number {
//   return type(arg) === 'int' || type(arg) === 'double'
// }

// export function isInteger(arg: unknown): arg is number {
//   return type(arg) === 'int'
// }

// export function isNaN(arg: number): boolean {
//   // return isnan(arg)
//   return isNumber(arg) && arg !== arg // `${arg}` === 'NaN';
// }

// export function isFinite(arg: number): boolean {
//   return isNumber(arg) && arg !== Infinity && arg !== -Infinity
// }

// export function isNullable(arg: unknown): arg is null | undefined {
//   return type(arg) === null
// }

// export function isNonNullable<T>(arg?: T | null | undefined): arg is NonNullable<T> {
//   return type(arg) !== null
// }

// export function guardNever<T, U extends TStrictEmptyObject | AssertNever<T>[]>(arg: never | U): U {
//   return arg
// }

// export function parseInt(x: string | number, base?: number | null): number {
//   return int(x, base ?? 10)
// }

// type BoolYes = 'y' | 'Yes' | 'On' | 'true' | 'True'
// type BoolNo = 'n' | 'No' | 'Off' | 'false' | 'False'
// type BoolYesNo = BoolYes | BoolNo | Lowercase<BoolYes | BoolNo> | Uppercase<BoolYes | BoolNo>

// export function parseBoolean(arg: Maybe<boolean | number | LiteralUnion<BoolYesNo>>): boolean {
//   if (isString(arg)) {
//     const str = lc(trim(arg))
//     switch (str) {
//       case 'y':
//       case 'yes':
//       case 'on':
//       case 'true':
//         return true
//       case 'n':
//       case 'no':
//       case 'off':
//       case 'false':
//         return false
//       default:
//         !!parseInt(str)
//     }
//   }

//   return !!arg
// }
// // export function parseBoolean(arg: Maybe<string | number | boolean>): boolean {
// //   if (isString(arg)) {
// //     return !!parseInt(trim(arg))
// //   }

// //   return !!arg
// // }

// export function deepClone<T>(arg: T): T {
//   let clone: any

//   if (isPlainObject(arg)) {
//     clone = {}
//     forEachObject(arg, (key, value) => {
//       clone[key] = deepClone(value)
//     })
//   } else if (isArray(arg)) {
//     clone = []
//     for (let item in arg) {
//       push(clone, deepClone(item))
//     }
//   } else {
//     clone = arg
//   }

//   return clone as T
// }

// export function isEqual(val1: unknown, val2: unknown): boolean {
//   if (type(val1) != type(val2)) {
//     return false
//   }

//   if (isArray(val1) && isArray(val2)) {
//     if (length(val1) != length(val2)) {
//       return false
//     }

//     return every(val1, (val, idx) => isEqual(val, val2[idx]))
//     // for (let i = 0; i < length(val1); i++) {
//     //   if (!isEqual(val1[i], val2[i])) {
//     //     return false
//     //   }
//     // }
//     // return true
//   } else if (isPlainObject(val1) && isPlainObject(val2)) {
//     return (
//       every(keys(val1), (key) => isEqual(val1[key], val2[key])) && every(keys(val2), (key) => key in val1 /* isNonNullable(val1[key]) */)
//     )

//     // for (let key in val1) {
//     //   if (!isEqual(val1[key], val2[key])) {
//     //     return false
//     //   }
//     // }
//     // for (let key in val2) {
//     //   if (val1[key] == null) {
//     //     return false
//     //   }
//     // }
//     // return true
//   } else {
//     return val1 == val2
//   }
// }

// export function identity<T>(arg: T): T {
//   return arg
// }

// /**
//  * Creates a export function that returns the result of invoking the provided functions with the this binding of the
//  * created function, where each successive invocation is supplied the return value of the previous.
//  *
//  * @see https://github.com/DefinitelyTyped/DefinitelyTyped/blob/fe9f2bfc7c6569a075c68ed4cb1a1e0a3d900d00/types/lodash/common/util.d.ts#L169C1-L204C86
//  */
// // // export function flow<A extends any[], R1, R2, R3, R4, R5, R6, R7>(
// // //   f1: (...args: A) => R1,
// // //   f2: (a: R1) => R2,
// // //   f3: (a: R2) => R3,
// // //   f4: (a: R3) => R4,
// // //   f5: (a: R4) => R5,
// // //   f6: (a: R5) => R6,
// // //   f7: (a: R6) => R7,
// // // ): (...args: A) => R7
// // // export function flow<A extends any[], R1, R2, R3, R4, R5, R6, R7>(
// // //   f1: (...args: A) => R1,
// // //   f2: (a: R1) => R2,
// // //   f3: (a: R2) => R3,
// // //   f4: (a: R3) => R4,
// // //   f5: (a: R4) => R5,
// // //   f6: (a: R5) => R6,
// // //   f7: (a: R6) => R7,
// // //   ...func: Array<(a: any) => any>
// // // ): (...args: A) => any
// // // export function flow<A extends any[], R1, R2, R3, R4, R5, R6>(
// // //   f1: (...args: A) => R1,
// // //   f2: (a: R1) => R2,
// // //   f3: (a: R2) => R3,
// // //   f4: (a: R3) => R4,
// // //   f5: (a: R4) => R5,
// // //   f6: (a: R5) => R6,
// // // ): (...args: A) => R6
// // // export function flow<A extends any[], R1, R2, R3, R4, R5>(
// // //   f1: (...args: A) => R1,
// // //   f2: (a: R1) => R2,
// // //   f3: (a: R2) => R3,
// // //   f4: (a: R3) => R4,
// // //   f5: (a: R4) => R5,
// // // ): (...args: A) => R5
// // // export function flow<A extends any[], R1, R2, R3, R4>(
// // //   f1: (...args: A) => R1,
// // //   f2: (a: R1) => R2,
// // //   f3: (a: R2) => R3,
// // //   f4: (a: R3) => R4,
// // // ): (...args: A) => R4
// // // export function flow<A extends any[], R1, R2, R3>(f1: (...args: A) => R1, f2: (a: R1) => R2, f3: (a: R2) => R3): (...args: A) => R3
// // // export function flow<A extends any[], R1, R2>(f1: (...args: A) => R1, f2: (a: R1) => R2): (...args: A) => R2
// // // export function flow<A extends any[], R1>(f1: (...args: A) => R1): (...args: A) => R1
// // export function flow(...funcs: Array<(...args: any[]) => any>): (...args: any[]) => any {
// //   return function (...args) {
// //     if (length(funcs) < 2) return null

// //     let result = call(funcs[0]!, null, null, ...args)

// //     for (let i = 1, len = length(funcs); i < len; i++) {
// //       result = call(funcs[i]!, null, null, result)
// //     }

// //     return result
// //   }
// // }

// // /**
// //  * @param {?(string|Object|Array)} arg
// //  * @returns {?Object|Array}
// //  */
// // export function parseJSON(arg) {
// //   if (!isString(arg) || isNullable(arg)) {
// //     return arg;
// //   }
// //
// //   const argProto = proto(arg);
// //
// //   print(`argProto: ${argProto}\n`);
// //
// //   try {
// //     const parsed = json(arg);
// //     print(`parsed: ${parsed}\n`);
// //
// //     if (isNullable(parsed)) {
// //       const argProto = proto(arg);
// //
// //       if (!isFunction(argProto.read)) {
// //         const argWithProto = proto(
// //           [json],
// //           { read: function() { return shift(this) } }
// //         );
// //
// //         return parseJSON(argWithProto);
// //       }
// //     }
// //
// //     return parsed;
// //   } catch (err) {
// //     const argProto = proto(arg);
// //
// //     if (!isFunction(argProto.read)) {
// //       const argWithProto = proto(
// //         [json],
// //         { read: function() { return shift(this) } }
// //       );
// //
// //       return parseJSON(argWithProto);
// //     }
// //   }
// //
// //   return null;
// // }
// /**
//  * ===========
//  * Array utils
//  * ===========
//  */

// /**
//  * Iterate through array
//  */
// export function forEach<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => void): void {
//   for (let idx = 0, len = length(array); idx < len; idx++) {
//     const item = array[idx]!

//     iteratee(item, idx, array)
//   }
// }

// /**
//  * Return true if **any** element of array is truthy
//  */
// export function some<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): boolean {
//   for (let idx = 0, len = length(array); idx < len; idx++) {
//     const item = array[idx]!

//     if (iteratee(item, idx, array)) {
//       return true
//     }
//   }

//   return false
// }

// /**
//  * Return true if **all** elements of array is truthy
//  */
// export function every<T, U extends T, Guard extends (value: T, index: number, array: T[]) => value is U>(
//   array: ReadonlyArray<T>,
//   predicate: Guard,
// ): array is GuardedType<Guard>[]
// export function every<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): boolean
// export function every<U>(
//   array: ReadonlyArray<unknown>,
//   predicate: (value: unknown, index: number, array: ReadonlyArray<unknown>) => value is U,
// ): array is U[]
// export function every<T>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => boolean): boolean {
//   for (let idx = 0, len = length(array); idx < len; idx++) {
//     const item = array[idx]!

//     if (!iteratee(item, idx, array)) {
//       return false
//     }
//   }

//   return true
// }

// /**
//  * Check exists item in array or substring in string
//  */
// export function includes(arg: string, item: string): boolean
// export function includes<T>(arg: ReadonlyArray<T>, item: T): boolean
// export function includes<T>(arg: ReadonlyArray<T> | string, item: T | string): boolean {
//   if (isString(arg) && isString(item)) {
//     return index(arg, item) >= 0
//   }
//   if (isArray(arg)) {
//     return index(arg, item) >= 0
//   }

//   return false
// }

// export function concat(...args: ReadonlyArray<string | number>): string
// export function concat<T>(...args: ReadonlyArray<MaybeArray<T>>): T[]
// export function concat<T>(...args: ReadonlyArray<MaybeArray<T> | string | number>): T[] | string {
//   if (some(args, (arg) => isArray(arg))) {
//     let result: T[] = []

//     forEach(args, (arg) => {
//       isArray(arg) ? push(result, ...arg) : push(result, arg)
//     })

//     return result
//   }

//   return reduce(args, (result, arg) => `${result}${arg}`, '')
// }

// export function flatten<T>(array: ReadonlyArray<MaybeArray<T>>, depth?: number): T[] {
//   depth ??= 1

//   const result: T[] = []

//   forEach(array, (item) => {
//     if (isArray(item) && depth > 0) {
//       push(result, ...flatten(item, depth - 1))
//     } else {
//       push(result, item)
//     }
//   })

//   return result
// }

// export function flattenDeep<T>(array: ReadonlyArray<MaybeArray<T>>): T[] {
//   return flatten(array, Infinity)
// }

// export function flatMap<T, U>(array: ReadonlyArray<T>, iteratee: (item: T, index: number, array: ReadonlyArray<T>) => U): UnwrapArray<U>[] {
//   const result = [] as UnwrapArray<U>[]

//   for (let idx = 0, len = length(array); idx < len; idx++) {
//     const res = iteratee(array[idx]!, idx, array)

//     isArray(res) ? push(result, ...res) : push(result, res)
//   }

//   return result
// }

// export function intersect<T, U>(a: T[], a2: U[]): IntersectUnions<T, U>[]
// export function intersect<T, U, S>(a: T[], a2: U[], a3: S[]): IntersectUnions<T, U, S>[]
// export function intersect<T, U, S, I>(a: T[], a2: U[], a3: S[], a4: I[]): IntersectUnions<T, U, S, I>[]
// export function intersect<T>(...arrays: T[][]): T[] {
//   if (!length(arrays)) return []

//   let result = arrays[0] ?? []

//   for (let i = 1, len = length(arrays); i < len; i++) {
//     result = filter(result, (item) => includes(arrays[i] ?? [], item))
//   }

//   return uniq(result)
// }

// export function difference<T>(array: T[], ...others: T[][]): T[] {
//   return filter(array, (item) => {
//     return !some(others, (other) => includes(other, item))
//   })
// }

// export function without<T>(array: T[], ...items: T[]): T[] {
//   return filter(array, (item) => !includes(items, item))
// }

// /**
//  * @example
//  * ```
//  * const nums = [1, 2, 3, 4, 5, 6, 7, 8];
//  * chunk(nums, 3); // [[1, 2, 3], [4, 5, 6], [7, 8]]
//  * ```
//  */
// export function chunk<T>(array: T[], size: number): T[][] {
//   const result: T[][] = []

//   if (size <= 0) return result

//   for (let i = 0, len = length(array); i < len; i += size) {
//     push(result, slice(array, i, i + size))
//   }

//   return result
// }

// type MemoListIterator<T, TResult, TList> = (prev: TResult, curr: T, index: number, array: TList) => TResult

// export function reduce<T>(array: T[], iteratee: MemoListIterator<T, T, T[]>, accumulator?: null | undefined): T | undefined
// export function reduce<T, TResult>(array: T[], iteratee: MemoListIterator<T, TResult, T[]>, accumulator: TResult): TResult
// export function reduce<T, TResult>(
//   array: T[],
//   iteratee: MemoListIterator<T, T | TResult, T[]>,
//   accumulator?: TResult | null | undefined,
// ): TResult | T | undefined {
//   let idx = 0
//   let acc = isNullable(accumulator) ? (idx++, array[0]) : accumulator

//   for (let len = length(array); idx < len; idx++) {
//     const item = array[idx]!

//     acc = iteratee(acc!, item, idx, array)
//   }

//   return acc
// }

// export function groupBy<T extends TUnknownObject>(
//   array: T[],
//   iteratee: (item: T, idx: number, array: T[]) => keyof T,
// ): Record<keyof T, T[]> {
//   const result = {} as Record<keyof T, T[]>

//   forEach(array, (item, idx, arr) => {
//     const key = iteratee(item, idx, arr)

//     if (isArray(result[key])) {
//       push(result[key], item)
//     } else {
//       result[key] = [item]
//     }
//   })

//   return result
// }

// export function toArray<T>(arg: MaybeArray<T>): T[] {
//   return isArray(arg) ? arg : [arg]
//   // return flatten([arg])
// }

// /**
//  * ============
//  * Object utils
//  * ============
//  */
// /***/

// export function forEachObject<T extends TUnknownObject, O extends ObjectsUnion2ObjectValuesUnion<T>>(
//   object: T,
//   iteratee: (key: keyof O, value: O[keyof O], object: O) => void,
// ): void {
//   const obj = object as unknown as O

//   forEach(keys(obj), (key) => {
//     iteratee(key, obj[key], obj)
//   })
// }

// // export function filterObject<T extends TUnknownObject>(object: T, iteratee: (key: keyof T, value: T[keyof T], object: T) => boolean): T {
// //   const filtered = {} as T

// //   forEachObject(object, (key, value) => {
// //     if (iteratee(key, value, object)) {
// //       filtered[key] = value
// //     }
// //   })

// //   return filtered
// // }

// // export function mapObject<T extends TUnknownObject, O extends ObjectsUnion2ObjectValuesUnion<T>, M>(
// //   object: T,
// //   iteratee: (key: keyof O, value: O[keyof O], object: O) => M,
// // ): Record<keyof O, M> {
// //   const obj = object as unknown as O
// //   const result = {} as Record<keyof T, M>

// //   forEach(keys(obj), (key) => {
// //     result[key] = iteratee(key, obj[key], obj)
// //     // iteratee(key, obj[key], obj)
// //   })

// //   // forEachObject(object, (key) => {
// //   //   result[key] = iteratee(key, object[key], object)
// //   // })

// //   return result
// // }

// export function entries<T extends TUnknownObject>(object: T): ObjectEntries<T> {
//   const result = [] as ObjectEntries<T>

//   forEachObject(object, (key, value) => {
//     push(result, [key, value])
//   })

//   return result
// }

// export function fromEntries<E extends ObjectEntries<TUnknownObject>>(entries: E): ObjectFromEntries<E> {
//   const result = {} as ObjectFromEntries<E>

//   forEach(entries, (entry) => {
//     // @ts-expect-error
//     result[entry[0]] = entry[1]
//   })

//   return result
// }

// export function pick<T extends TUnknownObject, K extends KeyofUnion<T>>(object: T, keys: K[]): PickUnion<T, K> {
//   const result = {} as PickUnion<T, K>

//   forEach(keys, (key) => {
//     if (key in object) {
//       // @ts-expect-error
//       result[key] = object[key]
//     }
//   })

//   return result
// }

// export function omit<T extends TUnknownObject, K extends KeyofUnion<T>>(object: T, omitKeys: K[]): OmitUnion<T, K> {
//   const result = {} as OmitUnion<T, K>

//   forEachObject(object, (key) => {
//     if (!includes(omitKeys, key)) {
//       // @ts-expect-error
//       result[key] = object[key]
//     }
//   })

//   return result
// }

// // /**
// //  * @example
// //  * ```
// //  * defaults({ 'a': 1 }, { 'b': 2 }, { 'a': '3' });
// //  * // => { 'a': 1, 'b': 2 }
// //  * ```
// //  * @todo wrong return type
// //  */
// // export function defaults<T extends object, U extends object>(target: T, ...sources: U[]): T & OmitUnion<U, keyof T>
// // export function defaults<T extends object>(target: T): T
// // export function defaults<T extends object, U extends object>(target: T, ...sources: U[]): (T & Omit<U, keyof T>) | T {
// //   forEach(sources, (source) => {
// //     if (!isPlainObject(source)) {
// //       return
// //     }

// //     forEachObject(source, (key, value) => {
// //       if (!(key in target)) {
// //         // @ts-expect-error
// //         target[key] = value
// //       }
// //     })
// //   })

// //   return target
// // }

// // /**
// //  * @example
// //  * ```
// //  * defaultsDeep({a: {b: 2}}, {a: {b: 1, c: 3}});
// //  * // => {a: {b: 2, c: 3}}
// //  * ```
// //  * @todo wrong return type
// //  */
// // export function defaultsDeep<T extends object, U extends object>(target: T, ...sources: U[]): T & U
// // export function defaultsDeep<T extends object>(target: T): T
// // export function defaultsDeep<T extends object, U extends object>(target: T, ...sources: U[]): (T & U) | T {
// //   if (!length(sources)) {
// //     return target
// //   }

// //   forEach(sources, (source) => {
// //     if (!isPlainObject(source)) {
// //       return
// //     }

// //     forEachObject(source, (key, value) => {
// //       if (
// //         isPlainObject(value) &&
// //         // @ts-expect-error
// //         isPlainObject(target[key])
// //       ) {
// //         defaultsDeep(target[key], value)
// //       } else if (!(key in target)) {
// //         // @ts-expect-error
// //         target[key] = value
// //       }
// //     })
// //   })

// //   return target
// // }

// /**
//  * @todo wrong return types
//  */
// export function merge<T extends TUnknownObject, U extends TUnknownObject>(target: T, ...sources: U[]): T & U
// export function merge<T extends TUnknownObject>(target: T): T
// export function merge<T extends TUnknownObject, U extends TUnknownObject>(target: T, ...sources: U[]): (T & U) | T {
//   if (!length(sources)) {
//     return target
//   }

//   forEach(sources, (source) => {
//     if (!isPlainObject(source)) {
//       return
//     }

//     forEachObject(source, (key, value) => {
//       // prettier-ignore
//       const targetValue = isPlainObject(value) && isPlainObject(target[key])
//         ? merge({ ...target[key] }, value)
//         : value

//       // @ts-expect-error
//       target[key] = targetValue
//     })
//   })

//   return target
// }

// /**
//  * ==============
//  * String utils
//  * ==============
//  */
// /***/

// export function toString(arg: any): string {
//   return `${arg}`
// }

// export function startsWith(string: string, searchString: string): boolean {
//   return index(string, searchString) === 0
// }

// export function endsWith(string: string, searchString: string): boolean {
//   return rindex(string, searchString) + length(searchString) === length(string)
// }

// export function repeat(str: string, count: number): string {
//   assert(count > 0, '`count` should be > 0')

//   let res = ''
//   while (count--) {
//     res += str
//   }
//   return res
// }

// export function indent(str: string, spaces: number): string {
//   assert(spaces >= 0, '`spaces` should be >= 0')

//   if (!spaces) {
//     return str
//   }

//   const lines = split(str, '\n')

//   return join(
//     '\n',
//     map(lines, (line) => `${repeat(' ', spaces)}${line}`),
//   )

//   // return flow(
//   //   () => split(str, '\n'),
//   //   (_) => map(_, (line) => `${repeat(' ', spaces)}${line}`),
//   //   (_) => join('\n', _),
//   // )()
// }

// /**
//  * ==============
//  * Misc
//  * ==============
//  */
// /***/

// type TEmptyValue = null | undefined | ''

// /**
//  * `true` if:
//  * - `null`
//  * - trimmed string is empty
//  * //- array is empty or every item is empty (recursively)
//  * //- object is empty or every value is empty (recursively)
//  */
// export function isEmpty(arg: unknown): arg is TEmptyValue /*| [] | TEmptyValue[] | Record<PropertyKey, TEmptyValue> */ {
//   if (isNullable(arg)) return true

//   if (isString(arg)) {
//     return !length(trim(arg))
//   }

//   // if (isArray(arg)) {
//   //   return !length(filter(arg, isEmpty))
//   // }

//   // if (isObject(arg)) {
//   //   return !length(filterObject(arg, (_, value) => isEmpty(value)))
//   // }

//   return false
// }

// export function isNonEmpty<T>(arg?: T | null | undefined): arg is NonNullable<T> {
//   return !isEmpty(arg)
// }

// /**
//  * Checks if `n` is between start and up to, but not including, end.
//  * If end is not specified, it's set to start with start then set to `0`.
//  * If start is greater than end the params are swapped to support negative ranges.
//  *
//  * @returns {boolean} `true` if `num` is within `min` (inclusive) and max (exclusive)
//  */
// export function inRange(num: number, min: number, max?: number): boolean {
//   if (isNullable(max)) {
//     max = min
//     min = 0
//   } else if (min > max) {
//     ;[min, max] = [max, min]
//   }

//   return num >= min && num < max
// }

// type TRenderable = string | number

// export function joinNonEmpty(data: ReadonlyArray<Maybe<TRenderable | undefined>>, sep: string): string {
//   return join(sep, filter(data, isNonEmpty))
// }

// export function joinWithEmpty(data: ReadonlyArray<Maybe<TRenderable | undefined>>, sep: string): string {
//   return join(
//     sep,
//     map(data, (_) => (isNullable(_) ? '' : _)),
//   )
// }

// export function mapJoinNonEmpty<T>(
//   data: ReadonlyArray<T>,
//   iteratee: (item: T, idx: number) => Maybe<TRenderable | undefined>,
//   sep: string,
// ): string {
//   const mapped = map(data, (item, idx) => iteratee(item, idx))
//   const filtered = filter(mapped, isNonEmpty)
//   return join(sep, filtered)

//   // return join(sep, filter(map(flatten([data]), iteratee), isNonEmpty))
//   // return flow(
//   //   () => map(toArray(data), (item, idx) => iteratee(item, idx)),
//   //   (_) => filter(_, isNonEmpty),
//   //   (_) => join(sep, _),
//   // )()
// }
