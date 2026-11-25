/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * # Builtin functions
 *
 * The core namespace is not an actual module but refers to the set of
 * builtin functions and properties available to `ucode` scripts.
 */
/***/
declare const ARGV: ReadonlyArray<string>
declare const SCRIPT_NAME: string
declare const REQUIRE_SEARCH_PATH: ReadonlyArray<string>
declare const modules: Record<string, Record<string, unknown>>

declare const global: {
  ARGV: typeof ARGV
  SCRIPT_NAME: typeof SCRIPT_NAME
  REQUIRE_SEARCH_PATH: typeof REQUIRE_SEARCH_PATH
  modules: typeof modules
  global: null
} & IGlobal
//  & Record<string, unknown>

interface IGlobal {}

type FdOrHandle = number | { fileno: () => number | null }

declare const __number: unique symbol

type Int = number & { readonly [__number]: 'Int' | 'Ieee754Int' | 'Int32' | 'UInt32' | 'Int64' | 'UInt64' }
type Double = number & { readonly [__number]: 'Double' | 'NaN' }
type NaN = number & { readonly [__number]: 'NaN' }

type Int32 = number & { readonly [__number]: 'Int32' }
type Int64 = number & { readonly [__number]: 'Int64' | 'Int32' | 'UInt32' | 'Ieee754Int' }
type UInt32 = number & { readonly [__number]: 'UInt32' }
type UInt64 = number & { readonly [__number]: 'UInt64' | 'UInt32' }

type Ieee754Int = number & { readonly [__number]: 'Ieee754Int' | 'Int32' | 'UInt32' }
type Ieee754 = Ieee754Int | Double

/**
 * Print any of the given values to stdout.
 *
 * The `print()` declare function writes a string representation of each given argument
 * to stdout and returns the amount of bytes written.
 *
 * String values are printed as-is, integer and double values are printed in
 * decimal notation, boolean values are printed as `true` or `false` while
 * arrays and objects are converted to their JSON representation before being
 * written to the standard output. The `null` value is represented by an empty
 * string so `print(null)` would print nothing. Resource values are printed in
 * the form `<type address>`, e.g. `<fs.file 0x7f60f0981760>`.
 *
 * If resource, array or object values contain a `tostring()` declare function in their
 * prototypes, then this declare function is invoked to obtain an alternative string
 * representation of the value.
 *
 * Examples:
 *
 * ```javascript
 * print(1 != 2);                       // Will print 'true'
 * print(0xff);                         // Will print '255'
 * print(2e3);                          // Will print '2000'
 * print(null);                         // Will print nothing
 * print({ hello: true, world: 123 });  // Will print '{ "hello": true, "world": 123 }'
 * print([1,2,3]);                      // Will print '[ 1, 2, 3 ]'
 *
 * print(proto({ foo: "bar" },          // Will print 'MyObj'
 *   { tostring: () => "MyObj" }));     // instead of '{ "foo": "bar" }'
 *
 * ```
 *
 * Returns the amount of bytes printed.
 *
 * @declare function print
 *
 * @param {...*} values
 * Arbitrary values to print
 *
 * @returns {number}
 */
declare function print(...values: any[]): Int

/**
 * Determine the length of the given object, array or string.
 *
 * Returns the length of the given value.
 *
 *  - For strings, the length is the amount of bytes within the string
 *  - For arrays, the length is the amount of array elements
 *  - For objects, the length is defined as the amount of keys
 *
 * Returns `null` if the given argument is not an object, array or string.
 *
 * @declare function length
 *
 * @param {Object|Array|string} x - The input object, array, or string.
 *
 * @returns {?number} - The length of the input.
 *
 * @example
 * length("test")                             // 4
 * length([true, false, null, 123, "test"])   // 5
 * length({foo: true, bar: 123, baz: "test"}) // 3
 * length({})                                 // 0
 * length(true)                               // null
 * length(10.0)                               // null
 */
declare function length(x: string | object | ReadonlyArray<unknown>): Int

/**
 * Finds the given value passed as the second argument within the array or
 * string specified in the first argument.
 *
 * Returns the first matching array index or first matching string offset or
 * `-1` if the value was not found.
 *
 * Returns `null` if the first argument was neither an array nor a string.
 *
 * @declare function index
 *
 * @param {Array|string} x
 * The array or string to search for the value.
 *
 * @param {*} needle
 * The value to find within the array or string.
 *
 * @returns {?number}
 *
 * @example
 * index("Hello hello hello", "ll")          // 2
 * index([ 1, 2, 3, 1, 2, 3, 1, 2, 3 ], 2)   // 1
 * index("foo", "bar")                       // -1
 * index(["Red", "Blue", "Green"], "Brown")  // -1
 * index(123, 2)                             // null
 */
declare function index(x: string, needle: string): Int
declare function index<T>(x: ReadonlyArray<T>, needle: T): Int

/**
 * Finds the given value passed as the second argument within the array or
 * string specified in the first argument.
 *
 * Returns the last matching array index or last matching string offset or
 * `-1` if the value was not found.
 *
 * Returns `null` if the first argument was neither an array nor a string.
 *
 * @declare function rindex
 *
 * @param {Array|string} x
 * The array or string to search for the value.
 *
 * @param {*} needle
 * The value to find within the array or string.
 *
 * @returns {?number}
 *
 * @example
 * rindex("Hello hello hello", "ll")          // 14
 * rindex([ 1, 2, 3, 1, 2, 3, 1, 2, 3 ], 2)   //  7
 * rindex("foo", "bar")                       // -1
 * rindex(["Red", "Blue", "Green"], "Brown")  // -1
 * rindex(123, 2)                             // null
 */
declare function rindex(x: string, needle: string): Int
declare function rindex<T>(x: ReadonlyArray<T>, needle: T): Int

/**
 * Pushes the given argument(s) to the given array.
 *
 * Returns the last pushed value.
 *
 * @declare function push
 *
 * @param {Array} arr
 * The array to push values to.
 *
 * @param {...*} [values]
 * The values to push.
 *
 * @returns {*}
 *
 * @example
 * let x = [ 1, 2, 3 ];
 * push(x, 4, 5, 6);    // 6
 * print(x, "\n");      // [ 1, 2, 3, 4, 5, 6 ]
 */
declare function push<T, U>(arr: Array<T>, ...values: U[]): U

/**
 * Pops the last item from the given array and returns it.
 *
 * Returns `null` if the array was empty or if a non-array argument was passed.
 *
 * @declare function pop
 *
 * @param {Array} arr
 * The input array.
 *
 * @returns {*}
 *
 * @example
 * let x = [ 1, 2, 3 ];
 * pop(x);          // 3
 * print(x, "\n");  // [ 1, 2 ]
 */
declare function pop<T>(arr: Array<T>): T | null | undefined

/**
 * Pops the first item from the given array and returns it.
 *
 * Returns `null` if the array was empty or if a non-array argument was passed.
 *
 * @declare function shift
 *
 * @param {Array} arr
 * The array from which to pop the first item.
 *
 * @returns {*}
 *
 * @example
 * let x = [ 1, 2, 3 ];
 * shift(x);        // 1
 * print(x, "\n");  // [ 2, 3 ]
 */
declare function shift<T>(arr: Array<T>): T | null | undefined

/**
 * Add the given values to the beginning of the array passed via first argument.
 *
 * Returns the last value added to the array.
 *
 * @declare function unshift
 *
 * @param {Array} arr
 * The array to which the values will be added.
 *
 * @param {...*} values
 * Values to add.
 *
 * @returns {*}
 *
 * @example
 * let x = [ 3, 4, 5 ];
 * unshift(x, 1, 2);  // 2
 * print(x, "\n");    // [ 1, 2, 3, 4, 5 ]
 */
declare function unshift<T, U>(arr: Array<T>, ...values: U[]): U

/**
 * Converts each given numeric value to a byte and return the resulting string.
 * Invalid numeric values or values < 0 result in `\0` bytes, values larger than
 * 255 are truncated to 255.
 *
 * Returns a new strings consisting of the given byte values.
 *
 * @declare function chr
 *
 * @param {...number} n1
 * The numeric values.
 *
 * @returns {string}
 *
 * @example
 * chr(65, 98, 99);  // "Abc"
 * chr(-1, 300);     // string consisting of an `0x0` and a `0xff` byte
 */
declare function chr(...n1: number[]): string

/**
 * Raise an exception with the given message and abort execution.
 *
 * @declare function die
 *
 * @param {string} [msg]
 * The error message.
 *
 * @throws {Error}
 * The error with the given message.
 *
 * @example
 * die(msg);
 */
declare function die(msg?: any /* null | string | IToStringable */): never

/**
 * Check whether the given key exists within the given object value.
 *
 * Returns `true` if the given key is present within the object passed as the
 * first argument, otherwise `false`.
 *
 * @declare function exists
 *
 * @param {Object} obj
 * The input object.
 *
 * @param {string} key
 * The key to check for existence.
 *
 * @returns {boolean}
 *
 * @example
 * let x = { foo: true, bar: false, qrx: null };
 * exists(x, 'foo');  // true
 * exists(x, 'qrx');  // true
 * exists(x, 'baz');  // false
 */
declare function exists<T extends object, K extends import('@aak-core/types').KeyofUnion<T>>(
  obj: T,
  key: K,
): obj is T extends Record<K, any> ? T : never
declare function exists<T extends object>(obj: T, key: PropertyKey): key is keyof T
// declare function exists<T extends object>(obj: T, key: PropertyKey): boolean

/**
 * Terminate the interpreter with the given exit code.
 *
 * This declare function does not return.
 *
 * @declare function exit
 *
 * @param {number} [n]
 * The exit code.
 *
 * @example
 * exit();
 * exit(5);
 */
declare function exit(n?: number | null | undefined): never

/**
 * Query an environment variable or then entire environment.
 *
 * Returns the value of the given environment variable, or - if omitted - a
 * dictionary containing all environment variables.
 *
 * @declare function getenv
 *
 * @param {string} [name]
 * The name of the environment variable.
 *
 * @returns {string|Object<string, string>}
 */
declare function getenv(name?: null | undefined): Record<string, string>
declare function getenv(name: string): string | null

/**
 * Filter the array passed as the first argument by invoking the function
 * specified in the second argument for each array item.
 *
 * If the invoked declare function returns a truthy result, the item is retained,
 * otherwise, it is dropped. The filter declare function is invoked with three
 * arguments:
 *
 * 1. The array value
 * 2. The current index
 * 3. The array being filtered
 *
 * (Note that the `map` declare function behaves similarly to `filter` with respect
 * to its `fn` parameters.)
 *
 * Returns a new array containing only retained items, in the same order as
 * the input array.
 *
 * @declare function filter
 *
 * @param {Array} arr
 * The input array.
 *
 * @param {Function} fn
 * The filter function.
 *
 * @returns {Array}
 *
 * @example
 * // filter out any empty string:
 * a = filter(["foo", "", "bar", "", "baz"], length)
 * // a = ["foo", "bar", "baz"]
 *
 * // filter out any non-number type:
 * a = filter(["foo", 1, true, null, 2.2], function(v) {
 *     return (type(v) == "int" || type(v) == "double");
 * });
 * // a = [1, 2.2]
 */
declare function filter<T, S extends T>(array: ReadonlyArray<T>, predicate: (value: T, index: UInt32, array: T[]) => value is S): S[]
declare function filter<T>(array: ReadonlyArray<T>, predicate: (value: T, index: UInt32, array: T[]) => boolean): T[]

/**
 * Converts the given hexadecimal string into a number.
 *
 * Returns the resulting integer value or `NaN` if the input value cannot be
 * interpreted as hexadecimal number.
 *
 * @declare function hex
 *
 * @param {string} x
 * The hexadecimal string to be converted.
 *
 * @returns {number}
 */
declare function hex(x: string): Int | NaN

/**
 * Converts the given value to an integer, using an optional base.
 *
 * Returns `NaN` if the value is not convertible.
 *
 * @declare function int
 *
 * @param {*} x
 * The value to be converted to an integer.
 *
 * @param {number} [base]
 * The base into which the value is to be converted, the default is 10.
 * Note that the base parameter is ignored if the `x` value is already numeric.
 *
 * @returns {number}
 *
 * @example
 * int("123")         // Returns 123
 * int("123", 10)     // 123
 * int("10 or more")  // 10
 * int("12.3")        // 12
 * int("123", 7)      // 66
 * int("abc", 16)     // 2748
 * int("xyz", 36)     // 44027
 * int(10.10, "2")    // 10, the invalid base is ignored
 * int("xyz", 16)     // NaN, bad value
 * int("1010", "2")   // NaN, bad base
 */
declare function int(x: unknown, base?: number | null | undefined): Int | NaN

/**
 * Joins the array passed as the second argument into a string, using the
 * separator passed in the first argument as glue.
 *
 * Returns `null` if the second argument is not an array.
 *
 * @declare function join
 *
 * @param {string} sep
 * The separator to be used in joining the array elements.
 *
 * @param {Array} arr
 * The array to be joined into a string.
 *
 * @returns {?string}
 */
declare function join(sep: string, arr: ReadonlyArray<unknown>): string

/**
 * Enumerates all object key names.
 *
 * Returns an array of all key names present in the passed object.
 * Returns `null` if the given argument is not an object.
 *
 * @declare function keys
 *
 * @param {object} obj
 * The object from which to retrieve the key names.
 *
 * @returns {?Array}
 */
declare function keys<T extends object>(obj: import('@aak-core/types').IsEqual<T, object> extends true ? T : never): string[]
declare function keys<T extends object>(obj: T): import('@aak-core/types').KeyofUnion<T>[]

/**
 * Convert the given string to lowercase and return the resulting string.
 *
 * Returns `null` if the given argument could not be converted to a string.
 *
 * @declare function lc
 *
 * @param {string} s
 * The input string.
 *
 * @returns {?string}
 * The lowercase string.
 *
 * @example
 * lc("HeLLo WoRLd!");  // "hello world!"
 */
// prettier-ignore
declare function lc<const T extends string>(str: T):
  T extends any
    ? string extends T
      ? string
      : Lowercase<T>
    : never

/**
 * Transform the array passed as the first argument by invoking the function
 * specified in the second argument for each array item.
 *
 * The mapping declare function is invoked with three arguments (see examples, below,
 * for some possibly counterintuitive usage):
 *
 * 1. The array value
 * 2. The current index
 * 3. The array being filtered
 *
 * (Note that the `filter` declare function behaves similarly to `map` with respect
 * to its `fn` parameters.)
 *
 * Returns a new array of the same length as the input array containing the
 * transformed values.
 *
 * @declare function map
 *
 * @param {Array} arr
 * The input array.
 *
 * @param {Function} fn
 * The mapping function.
 *
 * @returns {Array}
 *
 * @example
 * // turn into an array of string lengths:
 * a = map(["Apple", "Banana", "Bean"], length);
 * // a = [5, 6, 4]
 *
 * // map to type names:
 * a = map(["foo", 1, true, null, 2.2], type);
 * // a = ["string", "int", "bool", null, "double"]
 *
 * // attempt to naively use built-in 'int' to map an array:
 * a = map(["x", "2", "11", "7"], int)
 * // a = [NaN, NaN, 3, NaN]
 * //
 * // This is a direct result of 'int' being provided the second, index parameter
 * // for its base value in the conversion.
 * //
 * // The resulting calls to 'int' are as follows:
 * //  int("x",  0, [...]) - convert "x"  to base 0, 'int' ignores the third value
 * //  int("2",  1, [...]) - convert "2"  to base 1, digit out of range, so NaN
 * //  int("11", 2, [...]) - convert "11" to base 2, produced unexpected 3
 * //  int("7",  3, [...]) - convert "7"  to base 3, digit out of range, NaN again
 *
 * // remedy this by using an arrow declare function to ensure the proper base value
 * // (in this case, the default of 10) is passed to 'int':
 * a = map(["x", "2", "1", "7"], (x) => int(x))
 * // a = [NaN, 2, 1, 7]
 *
 * // convert base-2 values:
 * a = map(["22", "1010", "0001", "0101"], (x) => int(x, 2))
 * // a = [NaN, 10, 1, 5]
 */
declare function map<const A extends ReadonlyArray<any>, const U>(
  arr: A,
  callbackfn: (value: A[number], index: number, array: A) => U,
): { -readonly [K in keyof A]: U } // U[]

/**
 * Without further arguments, this declare function returns the byte value of the first
 * character in the given string.
 *
 * If an offset argument is supplied, the byte value of the character at this
 * position is returned. If an invalid index is supplied, the declare function will
 * return `null`. Negative index entries are counted towards the end of the
 * string, e.g. `-2` will return the value of the second last character.
 *
 * Returns the byte value of the character.
 * Returns `null` if the offset is invalid or if the input is not a string.
 *
 * @declare function ord
 *
 * @param {string} str
 * The input string.
 *
 * @param {number} [offset]
 * The offset of the character.
 *
 * @returns {?number}
 *
 * @example
 * ord("Abc");         // 65
 * ord("Abc", 0);      // 65
 * ord("Abc", 1);      // 98
 * ord("Abc", 2);      // 99
 * ord("Abc", 10);     // null
 * ord("Abc", -10);    // null
 * ord("Abc", "nan");  // null
 */
declare function ord(str: string, offset?: number | null | undefined): Int | null

/**
 * Query the type of the given value.
 *
 * Returns the type of the given value as a string which might be one of
 * `"function"`, `"object"`, `"array"`, `"double"`, `"int"`, or `"bool"`.
 *
 * Returns `null` when no value or `null` is passed.
 *
 * @declare function type
 * @param {*} x
 * The value to determine the type of.
 *
 * @returns {?('string'|'function'|'object'|'array'|'double'|'int'|'bool')}
 */
declare function type(x: unknown): TType

type TType =
  | null
  | 'string'
  | 'function'
  | 'object'
  | 'array'
  | 'double'
  | 'int'
  | 'bool'
  | 'regexp'
  | 'upvalue'
  | 'resource'
  | 'program'
  | 'source'
  | 'unknown'

/**
 * Reverse the order of the given input array or string.
 *
 * If an array is passed, returns the array in reverse order.
 * If a string is passed, returns the string with the sequence of the characters
 * reversed.
 *
 * Returns the reversed array or string.
 * Returns `null` if neither an array nor a string were passed.
 *
 * @declare function reverse
 *
 * @param {Array|string} arr_or_str
 * The input array or string.
 *
 * @returns {?(Array|string)}
 *
 * @example
 * reverse([1, 2, 3]);   // [ 3, 2, 1 ]
 * reverse("Abc");       // "cbA"
 */
declare function reverse(str: string): string
declare function reverse<const A extends ReadonlyArray<any>>(arr: A): A

/**
 * Sort the given array according to the given sort function.
 * If no sort declare function is provided, a default ascending sort order is applied.
 *
 * The input array is sorted in-place, no copy is made.
 *
 * The custom sort declare function is repeatedly called until the entire array is
 * sorted. It will receive two values as arguments and should return a value
 * lower than, larger than or equal to zero depending on whether the first
 * argument is smaller, larger or equal to the second argument respectively.
 *
 * Returns the sorted input array.
 *
 * @declare function sort
 *
 * @param {Array} arr
 * The input array to be sorted.
 *
 * @param {Function} [fn]
 * The sort function.
 *
 * @returns {Array}
 *
 * @example
 * sort([8, 1, 5, 9]) // [1, 5, 8, 9]
 * sort(["Bean", "Orange", "Apple"], function(a, b) {
 *    return length(a) - length(b);
 * }) // ["Bean", "Apple", "Orange"]
 */
declare function sort<const A extends any[], I extends A[number]>(arr: A, comparatorfn?: null | ((a: I, b: I) => number)): A
declare function sort<const T extends object, O extends import('@aak-core/types').ObjectsUnion2ObjectValuesUnion<T>, K extends keyof O>(
  obj: T,
  comparatorfn?: null | ((keyA: K, keyB: K, valueA: O[K], ValueB: O[K]) => number),
): T

/**
 * Removes the elements designated by `off` and `len` from the given array,
 * and replaces them with the additional arguments passed, if any.
 *
 * The array grows or shrinks as necessary.
 *
 * Returns the modified input array.
 *
 * @declare function splice
 *
 * @param {Array} arr
 * The input array to be modified.
 *
 * @param {number} offset
 * The index to start removing elements.
 *
 * @param {number} [len]
 * The number of elements to remove.
 *
 * @param {...*} [elements]
 * The elements to insert.
 *
 * @returns {*}
 *
 * @example
 * let x = [ 1, 2, 3, 4 ];
 * splice(x, 1, 2, "a", "b", "c");  // [ 1, "a", "b", "c", 4 ]
 * print(x, "\n");                  // [ 1, "a", "b", "c", 4 ]
 */
declare function splice<const A extends any[], const U>(
  arr: A,
  offset: number,
  len?: null | number,
  ...elements: U[]
): A extends any ? (A[number] | U)[] : never

/**
 * Performs a shallow copy of a portion of the source array, as specified by
 * the start and end offsets. The original array is not modified.
 *
 * Returns a new array containing the copied elements, if any.
 * Returns `null` if the given source argument is not an array value.
 *
 * @declare function slice
 *
 * @param {Array} arr
 * The source array to be copied.
 *
 * @param {number} [offset]
 * The index of the first element to copy.
 *
 * @param {number} [end]
 * The index of the first element to exclude from the returned array.
 *
 * @returns {Array}
 *
 * @example
 * slice([1, 2, 3])          // [1, 2, 3]
 * slice([1, 2, 3], 1)       // [2, 3]
 * slice([1, 2, 3], -1)      // [3]
 * slice([1, 2, 3], -3, -1)  // [1, 2]
 * slice([1, 2, 3], 10)      // []
 * slice([1, 2, 3], 2, 1)    // []
 * slice("invalid", 1, 2)    // null
 */
declare function slice<const A extends ReadonlyArray<any>>(arr: A, offset?: null | number, end?: null | number): A

/**
 * Split the given string using the separator passed as the second argument
 * and return an array containing the resulting pieces.
 *
 * If a limit argument is supplied, the resulting array contains no more than
 * the given amount of entries, that means the string is split at most
 * `limit - 1` times total.
 *
 * The separator may either be a plain string or a regular expression.
 *
 * Returns a new array containing the resulting pieces.
 *
 * @declare function split
 *
 * @param {string} str
 * The input string to be split.
 *
 * @param {string|RegExp} sep
 * The separator.
 *
 * @param {number} [limit]
 * The limit on the number of splits.
 *
 * @returns {Array}
 *
 * @example
 * split("foo,bar,baz", ",")     // ["foo", "bar", "baz"]
 * split("foobar", "")           // ["f", "o", "o", "b", "a", "r"]
 * split("foo,bar,baz", /[ao]/)  // ["f", "", ",b", "r,b", "z"]
 * split("foo=bar=baz", "=", 2)  // ["foo", "bar=baz"]
 */
declare function split(str: string, sep: string | RegExp, limit?: null | number): string[]
declare function split(str: unknown, sep: string | RegExp, limit?: null | number): null

/**
 * Extracts a substring out of `str` and returns it. First character is at
 * offset zero.
 *
 *  - If `off` is negative, starts that far back from the end of the string.
 *  - If `len` is omitted, returns everything through the end of the string.
 *  - If `len` is negative, leaves that many characters off the string end.
 *
 * Returns the extracted substring.
 *
 * @declare function substr
 *
 * @param {string} str
 * The input string.
 *
 * @param {number} [offset]
 * The starting offset.
 *
 * @param {number} [len]
 * The length of the substring.
 *
 * @returns {string}
 *
 * @example
 * s = "The black cat climbed the green tree";
 * substr(s, 4, 5);      // black
 * substr(s, 4, -11);    // black cat climbed the
 * substr(s, 14);        // climbed the green tree
 * substr(s, -4);        // tree
 * substr(s, -4, 2);     // tr
 */
declare function substr<S extends string | null | undefined>(
  str: S,
  offset?: number | null | undefined,
  len?: number | null | undefined,
): S extends string ? string : null

/**
 * Returns the current UNIX epoch.
 *
 * @declare function time
 *
 * @returns {number}
 *
 * @example
 * time();     // 1598043054
 */
declare function time(): Int

/**
 * Converts the given string to uppercase and returns the resulting string.
 *
 * Returns `null` if the given argument could not be converted to a string.
 *
 * @declare function uc
 *
 * @param {*} str
 * The string to be converted to uppercase.
 *
 * @returns {?string}
 *
 * @example
 * uc("hello");   // "HELLO"
 * uc(123);       // null
 */
// prettier-ignore
declare function uc<const T extends string>(str: T):
  T extends any
    ? string extends T
      ? string
      : Uppercase<T>
    : never

/**
 * Converts each given numeric value to an UTF-8 multibyte sequence and returns
 * the resulting string.
 *
 * Invalid numeric values or values outside the range `0`..`0x10FFFF` are
 * represented by the unicode replacement character `0xFFFD`.
 *
 * Returns a new UTF-8 encoded string consisting of unicode characters
 * corresponding to the given numeric codepoints.
 *
 * @declare function uchr
 *
 * @param {...number} args
 * Numeric values to convert.
 *
 * @returns {string}
 *
 * @example
 * uchr(0x2600, 0x26C6, 0x2601);  // "☀⛆☁"
 * uchr(-1, 0x20ffff, "foo");     // "���"
 */
declare function uchr(...args: number[]): string

/**
 * Returns an array containing all values of the given object.
 *
 * Returns `null` if no object was passed.
 *
 * @declare function values
 *
 * @param {*} obj
 * The object from which to extract values.
 *
 * @returns {?Array}
 *
 * @example
 * values({ foo: true, bar: false });   // [true, false]
 */
declare function values<T extends Record<PropertyKey, unknown>>(obj: T): T extends any ? T[keyof T][] : never

/**
 * Trim any of the specified characters in `c` from the start and end of `str`.
 * If the second argument is omitted, trims the characters, ` ` (space), `\t`,
 * `\r`, and `\n`.
 *
 * Returns the trimmed string.
 *
 * @declare function trim
 *
 * @param {string} str
 * The string to be trimmed.
 *
 * @param {string} [chr]
 * The characters to be trimmed from the start and end of the string.
 *
 * @returns {string}
 */
declare function trim<T extends string | null | undefined>(str: T, chr?: string | null | undefined): T extends string ? string : null

/**
 * Trim any of the specified characters from the start of the string.
 * If the second argument is omitted, trims the characters ` ` (space), '\t',
 * '\r', and '\n'.
 *
 * Returns the left trimmed string.
 *
 * @declare function ltrim
 *
 * @param {string} str
 * The input string.
 *
 * @param {string} [chr]
 * The characters to trim.
 *
 * @returns {string}
 *
 * @example
 * ltrim("  foo  \n")     // "foo  \n"
 * ltrim("--bar--", "-")  // "bar--"
 */
declare function ltrim<T extends string | null | undefined>(str: T, chr?: string | null | undefined): T extends string ? string : null

/**
 * Trim any of the specified characters from the end of the string.
 * If the second argument is omitted, trims the characters ` ` (space), '\t',
 * '\r', and '\n'.
 *
 * Returns the right trimmed string.
 *
 * @declare function rtrim
 *
 * @param {string} str
 * The input string.
 *
 * @param {string} [chr]
 * The characters to trim.
 *
 * @returns {string}
 *
 * @example
 * rtrim("  foo  \n")     // "  foo"
 * rtrim("--bar--", "-")  // "--bar"
 */
declare function rtrim<T extends string | null | undefined>(str: T, chr?: string | null | undefined): T extends string ? string : null

/**
 * Formats the given arguments according to the given format string.
 *
 * See {@link printf|`printf()`} for details.
 *
 * Returns the formatted string.
 *
 * @declare function sprintf
 *
 * @param {string} fmt
 * The format string.
 *
 * @param {...*} [args]
 * Arguments to be formatted.
 *
 * @returns {string}
 *
 * @example
 * sprintf("Hello %s", "world");    // "Hello world"
 * sprintf("%08x", 123);            // "0000007b"
 * sprintf("%c%c%c", 65, 98, 99);   // "Abc"
 * sprintf("%g", 10 / 3.0);         // "3.33333"
 * sprintf("%2$d %1$d", 12, 34);    // "34 12"
 * sprintf("%J", [1,2,3]);          // "[1,2,3]"
 */
declare function sprintf(fmt: string, ...args: any[]): string

/**
 *
 * {@link https://kaf401.rloc.ru/Informatics/formats.htm formats description (ru)}
 *
 * Formats the given arguments according to the given format string and outputs
 * the result to stdout.
 *
 * Ucode supports a restricted subset of the formats allowed by the underlying
 * libc's `printf()` implementation, namely it allows the `d`, `i`, `o`, `u`,
 * `x`, `X`, `e`, `E`, `f`, `F`, `g`, `G`, `c` and `s` conversions.
 *
 * Additionally, an ucode specific `J` format is implemented, which causes the
 * corresponding value to be formatted as JSON string. By prefixing the `J`
 * format letter with a precision specifier, the resulting JSON output will be
 * pretty printed. A precision of `0` will use tabs for indentation, any other
 * positive precision will use that many spaces for indentation while a negative
 * or omitted precision specifier will turn off pretty printing.
 *
 * Other format specifiers such as `n` or `z` are not accepted and returned
 * verbatim. Format specifiers including `*` directives are rejected as well.
 *
 * Returns the number of bytes written to the standard output.
 *
 * @declare function printf
 *
 * @param {string} fmt
 * The format string.
 *
 * @param {...*} [args]
 * Arguments to be formatted.
 *
 * @returns {number}
 *
 * @example
 * {%
 *   printf("Hello %s\n", "world");  // Hello world
 *   printf("%08x\n", 123);          // 0000007b
 *   printf("%c%c%c\n", 65, 98, 99); // Abc
 *   printf("%g\n", 10 / 3.0);       // 3.33333
 *   printf("%2$d %1$d\n", 12, 34);  // 34 12
 *   printf("%J", [1,2,3]);          // [ 1, 2, 3 ]
 *
 *   printf("%.J", [1,2,3]);
 *   // [
 *   //         1,
 *   //         2,
 *   //         3
 *   // ]
 *
 *   printf("%.2J", [1,2,3]);
 *   // [
 *   //   1,
 *   //   2,
 *   //   3
 *   // ]
 * %}
 */
declare function printf(fmt: string, ...args: any[]): Int

/**
 * Load and evaluate ucode scripts or shared library extensions.
 *
 * The `require()` declare function expands each member of the global
 * `REQUIRE_SEARCH_PATH` array to a filesystem path by replacing the `*`
 * placeholder with a slash-separated version of the given dotted module name
 * and subsequently tries to load a file at the resulting location.
 *
 * If a file is found at one of the search path locations, it is compiled and
 * evaluated or loaded via the C runtime's `dlopen()` function, depending on
 * whether the found file is a ucode script or a compiled dynamic library.
 *
 * The resulting program declare function of the compiled/loaded module is then
 * subsequently executed with the current global environment, without a `this`
 * context and without arguments.
 *
 * Finally, the return value of the invoked program declare function is returned back
 * by `require()` to the caller.
 *
 * By default, modules are cached in the global `modules` dictionary and
 * subsequent attempts to require the same module will return the cached module
 * dictionary entry without re-evaluating the module.
 *
 * To force reloading a module, the corresponding entry from the global
 * `modules` dictionary can be deleted.
 *
 * To preload a module or to provide a "virtual" module without a corresponding
 * filesystem resource, an entry can be manually added to the global `modules`
 * dictionary.
 *
 * Summarized, the `require()` declare function can be roughly described by the
 * following code:
 *
 * ```
 * declare function require(name) {
 *     if (exists(modules, name))
 *         return modules[name];
 *
 *     for (const item in REQUIRE_SEARCH_PATH) {
 *         const modpath = replace(item, '*', replace(name, '.', '/'));
 *         const entryfunc = loadfile(modpath, { raw_mode: true });
 *
 *         if (entryfunc) {
 *             const modval = entryfunc();
 *             modules[name] = modval;
 *
 *             return modval;
 *         }
 *     }
 *
 *     die(`Module ${name} not found`);
 * }
 * ```
 *
 * Due to the fact that `require()` is a runtime operation, module source code
 * is only lazily evaluated/loaded upon invoking the first require invocation,
 * which might lead to situations where errors in module sources are only
 * reported much later throughout the program execution. Unless runtime loading
 * of modules is absolutely required, e.g. to conditionally load extensions, the
 * compile time
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#named_import|`import` syntax}
 * should be preferred.
 *
 * Returns the module value (typically an object) on success.
 *
 * Throws an exception if the module declare function threw an exception.
 *
 * Throws an exception if no matching module could be found, if the module
 * contains syntax errors or upon other I/O related problems.
 *
 * @declare function require
 *
 * @param {string} name
 * The name of the module to require in dotted notation.
 *
 * @returns {*}
 *
 * @example
 * // Require the `example/acme.uc` or `example/acme.so` module
 * const acme = require('example.acme');
 *
 * // Requiring the same name again will yield the cached instance
 * const acme2 = require('example.acme');
 * assert(acme === acme2);
 *
 * // Deleting the module dictionary entry will force a reload
 * delete modules['example.acme'];
 * const acme3 = require('example.acme');
 * assert(acme !== acme3);
 *
 * // Preloading a "virtual" module
 * modules['example.test'] = {
 *   hello: function() { print("This is the example module\n"); }
 * };
 *
 * const test = require('example.test');
 * test.hello();  // will print "This is the example module"
 */
declare function require<M extends null | Record<string, unknown>>(name: string): M

type Ip4Base = `${number}.${number}.${number}.${number}`
type Ip6Base = `${string}:${string}`
type Ip4ArrBase = [number, number, number, number]
// prettier-ignore
type Ip6ArrBase = [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number]

type __Ip4Like = { readonly __ipVersionLike: 4 }
type __Ip6Like = { readonly __ipVersionLike: 6 }

type __Ip4<Base, Brand extends object | unknown = unknown> = Base &
  import('@aak-core/types').Pretty<{ readonly __ipVersion: 4 } & __Ip4Like & Brand>

type __Ip6<Base, Brand extends object | unknown = unknown> = Base &
  import('@aak-core/types').Pretty<{ readonly __ipVersion: 6 } & __Ip6Like & Brand>

type IpExample = Ip4Example | Ip6Example
type Ip4Example = '127.0.0.1' | '192.168.0.1'
type Ip6Example = '::1' | '::ffff:c0a8:1'
type Ip4Raw<E extends Ip4Example = Ip4Example> = import('@aak-core/types').LiteralUnion<E>
type Ip6Raw<E extends Ip6Example = Ip6Example> = import('@aak-core/types').LiteralUnion<E>

//

type Ip = Ip4 | Ip6
type IpLike = Ip4Like | Ip6Like
type IpRaw = Ip4Raw | Ip6Raw

type IpArr = Ip4Arr | Ip6Arr
// type IpArrRaw = readonly number[]
type IpArrRaw = ReadonlyArray<unknown>

type Ip4 = __Ip4<Ip4Base>
type Ip6 = __Ip6<Ip6Base>
type Ip4Like = Ip4Base & __Ip4Like
type Ip6Like = Ip6Base & __Ip6Like

type Ip4Arr = __Ip4<Ip4ArrBase>
type Ip6Arr = __Ip6<Ip6ArrBase>

// Start/end

type IpStartRaw = Ip4StartRaw | Ip6StartRaw
type IpStartArrRaw = IpArrRaw
type IpEndRaw = Ip4EndRaw | Ip6EndRaw
type IpEndArrRaw = IpArrRaw

type IpStart = Ip4Start | Ip6Start
type IpStartArr = Ip4StartArr | Ip6StartArr
type IpEnd = Ip4End | Ip6End
type IpEndArr = Ip4EndArr | Ip6EndArr

type Ip4StartBase = '0.0.0.0'
type Ip6StartBase = '::'
type Ip4EndBase = '255.255.255.255'
type Ip6EndBase = 'ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff'
type Ip4StartArrBase = [0, 0, 0, 0]
type Ip6StartArrBase = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
type Ip4EndArrBase = [255, 255, 255, 255]
type Ip6EndArrBase = [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]

type Ip4StartExample = Ip4StartBase
type Ip6StartExample = Ip6StartBase
type Ip4EndExample = Ip4EndBase
type Ip6EndExample = Ip6EndBase

type Ip4StartRaw<E extends Ip4StartBase = Ip4StartExample> = import('@aak-core/types').LiteralUnion<E>
type Ip6StartRaw<E extends Ip6StartBase = Ip6StartExample> = import('@aak-core/types').LiteralUnion<E>
type Ip4EndRaw<E extends Ip4EndBase = Ip4EndExample> = import('@aak-core/types').LiteralUnion<E>
type Ip6EndRaw<E extends Ip6EndBase = Ip6EndExample> = import('@aak-core/types').LiteralUnion<E>

type __Ip4Edge<T extends Ip4StartBase | Ip4EndBase | Ip4StartArrBase | Ip4EndArrBase, Brand extends object | unknown = unknown> = __Ip4<
  T,
  __IpNetmask & Brand
>

type __Ip6Edge<T extends Ip6StartBase | Ip6EndBase | Ip6StartArrBase | Ip6EndArrBase, Brand extends object | unknown = unknown> = __Ip6<
  T,
  Brand
>

type Ip4Start = __Ip4Edge<Ip4StartBase>
type Ip6Start = __Ip6Edge<Ip6StartBase>
type Ip4End = __Ip4Edge<Ip4EndBase>
type Ip6End = __Ip6Edge<Ip6EndBase>

type Ip4StartArr = __Ip4Edge<Ip4StartArrBase>
type Ip6StartArr = __Ip6Edge<Ip6StartArrBase>
type Ip4EndArr = __Ip4Edge<Ip4EndArrBase>
type Ip6EndArr = __Ip6Edge<Ip6EndArrBase>

// Netmask

type __IpNetmask = {
  readonly __ipNetmask: true
}

type IpNetmaskFirstOctet = 0 | 128 | 192 | 224 | 240 | 248 | 252 | 254 | 255

type IpNetmaskExample = '255.255.255.0'
type IpNetmaskAnyExample = Ip4StartExample
type IpNetmaskHostExample = Ip4EndExample

type IpNetMaskRaw<T extends string = IpNetmaskExample> = import('@aak-core/types').LiteralUnion<T>
type IpNetMaskArrRaw = IpArrRaw

type IpNetmaskBase = Ip4Base
type IpNetmaskLike = Ip4Like
type IpNetmaskAnyBase = Ip4StartBase
type IpNetmaskHostBase = Ip4EndBase

type IpNetmaskArrBase = Ip4ArrBase
type IpNetmaskAnyArrBase = Ip4StartArrBase
type IpNetmaskHostArrBase = Ip4EndArrBase

type IpNetmask = __Ip4<Ip4Base, __IpNetmask>
type IpNetmaskAny = Ip4Start
type IpNetmaskHost = Ip4End

type IpNetmaskArr = __Ip4<Ip4ArrBase, __IpNetmask>
type IpNetmaskAnyArr = Ip4StartArr
type IpNetmaskHostArr = Ip4EndArr

type __ExBr<T, Base> = import('@aak-core/types').ExtractBrand<T, Base>

/**
 * Convert the given IP address string to an array of byte values.
 *
 * IPv4 addresses result in arrays of 4 integers while IPv6 ones in arrays
 * containing 16 integers. The resulting array can be turned back into IP
 * address strings using the inverse `arrtoip()` function.
 *
 * Returns an array containing the address byte values.
 * Returns `null` if the given argument is not a string or an invalid IP.
 *
 * @declare function iptoarr
 *
 * @param {string} address
 * The IP address string to convert.
 *
 * @returns {?number[]}
 *
 * @example
 * iptoarr("192.168.1.1")              // [ 192, 168, 1, 1 ]
 * iptoarr("fe80::fc54:ff:fe82:abbd")  // [ 254, 128, 0, 0, 0, 0, 0, 0, 252, 84,
 *                                     //   0, 255, 254, 130, 171, 189 ])
 * iptoarr("foo")                      // null (invalid address)
 * iptoarr(123)                        // null (not a string)
 */
declare function iptoarr<const T extends IpRaw | null | undefined>(address: T): IpToArr<T>
declare function iptoarr(address: unknown): IpArr | null

type IpToArr<T extends IpRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends Ip4StartBase ? __Ip4Edge<Ip4StartArrBase, __ExBr<T, Ip4StartBase>>
  : T extends Ip6StartBase ? __Ip6Edge<Ip6StartArrBase, __ExBr<T, Ip6StartBase>>
  : T extends Ip4EndBase ? __Ip4Edge<Ip4EndArrBase, __ExBr<T, Ip4EndBase>>
  : T extends Ip6EndBase ? __Ip6Edge<Ip6EndArrBase, __ExBr<T, Ip6EndBase>>
  : T extends Ip4Base ? __Ip4<Ip4ArrBase, __ExBr<T, Ip4Base>> | (T extends Ip ? never : null)
  : T extends Ip6Base ? __Ip6<Ip6ArrBase, __ExBr<T, Ip6Base>> | (T extends Ip ? never : null)
  : T extends IpRaw ? IpArr | null
  : never

/**
 * Convert the given input array of byte values to an IP address string.
 *
 * Input arrays of length 4 are converted to IPv4 addresses, arrays of length 16
 * to IPv6 ones. All other lengths are rejected. If any array element is not an
 * integer or exceeds the range 0..255 (inclusive), the array is rejected.
 *
 * Returns a string containing the formatted IP address.
 * Returns `null` if the input array was invalid.
 *
 * @declare function arrtoip
 *
 * @param {number[]} arr
 * The byte array to convert into an IP address string.
 *
 * @returns {?string}
 *
 * @example
 * arrtoip([ 192, 168, 1, 1 ])   // "192.168.1.1"
 * arrtoip([ 254, 128, 0, 0, 0, 0, 0, 0, 252, 84, 0, 255, 254, 130, 171, 189 ])
 *                               // "fe80::fc54:ff:fe82:abbd"
 * arrtoip([ 1, 2, 3])           // null (invalid length)
 * arrtoip([ 1, "2", -5, 300 ])  // null (invalid values)
 * arrtoip("123")                // null (not an array)
 */
declare function arrtoip<const T extends IpArrRaw | null | undefined>(arr: T): ArrToIp<T>
declare function arrtoip(arr: unknown): Ip | null

type ArrToIp<T extends IpArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends Ip4StartArrBase ? __Ip4Edge<Ip4StartBase, __ExBr<T, Ip4StartArrBase>>
  : T extends Ip6StartArrBase ? __Ip6Edge<Ip6StartBase, __ExBr<T, Ip6StartArrBase>>
  : T extends Ip4EndArrBase ? __Ip4Edge<Ip4EndBase, __ExBr<T, Ip4EndArrBase>>
  : T extends Ip6EndArrBase ? __Ip6Edge<Ip6EndBase, __ExBr<T, Ip6EndArrBase>>
  : T extends Ip4ArrBase ? __Ip4<Ip4Base, __ExBr<T, Ip4ArrBase>> | (T extends IpArr ? never : null)
  : T extends Ip6ArrBase ? __Ip6<Ip6Base, __ExBr<T, Ip6ArrBase>> | (T extends IpArr ? never : null)
  : T extends IpArrRaw ? Ip | null
  : never

/**
 * Match the given string against the regular expression pattern specified as
 * the second argument.
 *
 * If the passed regular expression uses the `g` flag, the return value will be
 * an array of arrays describing all found occurrences within the string.
 *
 * Without the `g` modifier, an array describing the first match is returned.
 *
 * Returns `null` if the pattern was not found within the given string.
 *
 * @declare function match
 *
 * @param {string} str
 * The string to be matched against the pattern.
 *
 * @param {RegExp} pattern
 * The regular expression pattern.
 *
 * @returns {?Array}
 *
 * @example
 * match("foobarbaz", /b.(.)/)   // ["bar", "r"]
 * match("foobarbaz", /b.(.)/g)  // [["bar", "r"], ["baz", "z"]]
 */
declare function match(str: string, pattern: RegExp): RegExpMatchedArray | RegExpMatchedArray[] | null
type RegExpMatchedArray = [all: string, ...group: string[]]

/**
 * Replace occurrences of the specified pattern in the string passed as the
 * first argument.
 *
 * - The pattern value may be either a regular expression or a plain string.
 * - The replace value may be a declare function which is invoked for each found pattern
 *   or any other value which is converted into a plain string and used as
 *   replacement.
 * - When an optional limit is specified, substitutions are performed only that
 *   many times.
 * - If the pattern is a regular expression and not using the `g` flag, then
 *   only the first occurrence in the string is replaced.
 * - If the `g` flag is used or if the pattern is not a regular expression, all
 *   occurrences are replaced.
 * - If the replace value is a callback function, it is invoked with the found
 *   substring as the first and any capture group values as subsequent
 *   parameters.
 * - If the replace value is a string, specific substrings are substituted
 *   before it is inserted into the result.
 *
 * Returns a new string with the pattern replaced.
 *
 * @declare function replace
 *
 * @param {string} str
 * The string in which to replace occurrences.
 *
 * @param {RegExp|string} pattern
 * The pattern to be replaced.
 *
 * @param {Function|string} replace
 * The replacement value.
 *
 * @param {number} [limit]
 * The optional limit of substitutions.
 *
 * @returns {string}
 *
 * @example
 * replace("barfoobaz", /(f)(o+)/g, "[$$|$`|$&|$'|$1|$2|$3]")  // bar[$|bar|foo|baz|f|oo|$3]baz
 * replace("barfoobaz", /(f)(o+)/g, uc)                        // barFOObaz
 * replace("barfoobaz", "a", "X")                              // bXrfoobXz
 * replace("barfoobaz", /(.)(.)(.)/g, function(m, c1, c2, c3) {
 *     return c3 + c2 + c1;
 * })                                                          // raboofzab
 * replace("aaaaa", "a", "x", 3)                               // xxxaa
 * replace("foo bar baz", /[ao]/g, "x", 3)                     // fxx bxr baz
 */
declare function replace(
  str: string,
  pattern: RegExp | string,
  replace: string | ((matched: string, ...groups: (null | string)[]) => string),
  limit?: null | number,
): string

/**
 * Parse the given string or resource as JSON and return the resulting value.
 *
 * If the input argument is a plain string, it is directly parsed as JSON.
 *
 * If an array, object or resource value is given, this declare function will attempt to
 * invoke a `read()` method on it to read chunks of input text to incrementally
 * parse as JSON data. Reading will stop if the object's `read()` method returns
 * either `null` or an empty string.
 *
 * Throws an exception on parse errors, trailing garbage, or premature EOF.
 *
 * Returns the parsed JSON data.
 *
 * @declare function json
 *
 * @param {string} str_or_resource
 * The string or resource object to be parsed as JSON.
 *
 * @returns {*}
 *
 * @example
 * json('{"a":true, "b":123}')   // { "a": true, "b": 123 }
 * json('[1,2,')                 // Throws an exception
 *
 * import { open } from 'fs';
 * let fd = open('example.json', 'r');
 * json(fd);                     // will keep invoking `fd.read()` until EOF and
 *                               // incrementally parse each read chunk.
 *
 * let x = proto(
 *     [ '{"foo":', 'true, ', '"bar":', 'false}' ],
 *     { read: function() { return shift(this) } }
 * );
 * json(x);                      // will keep invoking `x.read()` until array
 *                               // is empty incrementally parse each piece
 *
 */
declare function json(input: string | Readable): import('@aak-core/types').Json

interface Readable {
  read(length: 1024): string | null
}

/**
 * Evaluate and include the file at the given path and optionally override the
 * execution scope with the given scope object.
 *
 * By default, the file is executed within the same scope as the calling
 * `include()`, but by passing an object as the second argument, it is possible
 * to extend the scope available to the included file.
 *
 * This is useful to supply additional properties as global variables to the
 * included code. To sandbox included code, that is giving it only access to
 * explicitly provided properties, the `proto()` declare function can be used to create
 * a scope object with an empty prototype.
 *
 * @declare function include
 *
 * @param {string} path
 * The path to the file to be included.
 *
 * @param {Object} [scope]
 * The optional scope object to override the execution scope.
 *
 * @example
 * // Load and execute "foo.uc" immediately
 * include("./foo.uc")
 *
 * // Execute the "supplemental.ucode" in an extended scope and make the "foo"
 * // and "bar" properties available as global variables
 * include("./supplemental.uc", {
 *   foo: true,
 *   bar: 123
 * })
 *
 * // Execute the "untrusted.ucode" in a sandboxed scope and make the "foo" and
 * // "bar" variables as well as the "print" declare function available to it.
 * // By assigning an empty prototype object to the scope, included code has no
 * // access to other global values anymore.
 * include("./untrusted.uc", proto({
 *   foo: true,
 *   bar: 123,
 *   print: print
 * }, {}))
 */
declare function include(path: string, scope?: object | null | undefined): null

/**
 * When invoked with a string value as the first argument, the declare function acts
 * like `include()` but captures the output of the included file as a string and
 * returns the captured contents.
 *
 * The second argument is treated as the scope.
 *
 * When invoked with a declare function value as the first argument, `render()` calls
 * the given declare function and passes all subsequent arguments to it.
 *
 * Any output produced by the called declare function is captured and returned as a
 * string. The return value of the called declare function is discarded.
 *
 * @declare function render
 *
 * @param {string|Function} path_or_func
 * The path to the file or the declare function to be rendered.
 *
 * @param {Object|*} [scope_or_fnarg1]
 * The optional scope or the first argument for the function.
 *
 * @param {*} [fnarg2]
 * The second argument for the function.
 *
 * @param {...*} [fnargN]
 * Additional arguments for the function.
 *
 * @returns {string}
 *
 * @example
 * // Renders template file with given scope and captures the output as a string
 * const output = render("./template.uc", { foo: "bar" });
 *
 * // Calls a function, captures the output, and returns it as a string
 * const result = render(function(name) {
 *     printf("Hello, %s!\n", name);
 * }, "Alice");
 */
declare function render<F extends (...fnargs: A) => void, A extends unknown[]>(fn: F, ...fnarg: A): string
declare function render(path: string, scope?: null | object): string

/**
 * Print any of the given values to stderr. Arrays and objects are converted to
 * their JSON representation.
 *
 * Returns the amount of bytes printed.
 *
 * @declare function warn
 *
 * @param {...*} values
 * The values to be printed.
 *
 * @returns {number}
 *
 * @example
 * warn("Hello", "world");  // Print "Helloworld" to stderr
 * warn({ key: "value" });  // Print JSON representation of the object to stderr
 */
declare function warn(...values: unknown[]): Int

/**
 * Executes the given command, waits for completion, and returns the resulting
 * exit code.
 *
 * The command argument may be either a string, in which case it is passed to
 * `/bin/sh -c`, or an array, which is directly converted into an `execv()`
 * argument vector.
 *
 *  - If the program terminated normally, a positive integer holding the
 *    program's `exit()` code is returned.
 *  - If the program was terminated by an uncaught signal, a negative signal
 *    number is returned.
 *  - If the optional timeout argument is specified, the program is terminated
 *    by `SIGKILL` after that many milliseconds if it doesn't complete within
 *    the timeout.
 *
 * Omitting the timeout argument or passing `0` disables the command timeout.
 *
 * Returns the program exit code.
 *
 * @declare function system
 *
 * @param {string|Array} command
 * The command to be executed.
 *
 * @param {number} [timeout]
 * The optional timeout in milliseconds.
 *
 * @returns {number}
 *
 * @example
 * // Execute through `/bin/sh`
 * // prints "Hello world" to stdout and returns 3
 * system("echo 'Hello world' && exit 3");
 *
 * // Execute argument vector
 * // prints the UNIX timestamp to stdout and returns 0
 * system(["/usr/bin/date", "+%s"]);
 *
 * // Apply a timeout
 * // returns -9
 * system("sleep 3 && echo 'Success'", 1000);
 */
declare function system(command: string | ReadonlyArray<string>, timeout?: number | null | undefined): Int

/**
 * Enables or disables VM opcode tracing.
 *
 * When invoked with a positive non-zero level, opcode tracing is enabled and
 * debug information is printed to stderr as the program is executed.
 *
 * Invoking `trace()` with zero as an argument turns off opcode tracing.
 *
 * Returns the previous level of tracing.
 *
 * @declare function trace
 *
 * @param {number} level
 * The level of tracing to enable.
 *
 * @returns {number}
 * The previous level of tracing.
 *
 * @example
 * trace(1);   // Enables opcode tracing
 * trace(0);   // Disables opcode tracing
 */
declare function trace(level: number): Int

/**
 * Get or set the prototype of the array or object value `val`.
 *
 * When invoked without a second argument, the declare function returns the current
 * prototype of the value in `val` or `null` if there is no prototype or if the
 * given value is neither an object nor an array.
 *
 * When invoked with a second prototype argument, the given `proto` value is set
 * as the prototype on the array or object in `val`.
 *
 * Throws an exception if the given prototype value is not an object.
 *
 * @declare function proto
 *
 * @param {Array|Object} val
 * The array or object value.
 *
 * @param {Object} [proto]
 * The optional prototype object.
 *
 * @returns {?Object}
 *
 * @example
 * const arr = [1, 2, 3];
 * proto(arr);                 // Returns the current prototype of the array (null by default)
 * proto(arr, { foo: true });  // Sets the given object as the prototype of the array
 */
declare function proto<const T, P extends Record<PropertyKey, unknown>>(val: T, proto?: null | undefined): P | null
declare function proto<
  This extends import('@aak-core/types').Assign<P, T>,
  const T extends object,
  const P extends Record<string, unknown>,
>(val: T & ThisType<This>, proto: P & ThisType<This>): This

/**
 * Pause execution for the given amount of milliseconds.
 *
 * @declare function sleep
 *
 * @param {number} milliseconds
 * The amount of milliseconds to sleep.
 *
 * @returns {boolean}
 *
 * @example
 * sleep(1000);                          // Sleeps for 1 second
 */
declare function sleep(milliseconds: number): boolean

/**
 * Raise an exception with the given message parameter when the value in `cond`
 * is not truish.
 *
 * When `message` is omitted, the default value is `Assertion failed`.
 *
 * @declare function assert
 *
 * @param {*} cond
 * The value to check for truthiness.
 *
 * @param {string} [message]
 * The message to include in the exception.
 *
 * @throws {Error} When the condition is falsy.
 *
 * @example
 * assert(true, "This is true");  // No exception is raised
 * assert(false);                 // Exception is raised with the default message "Assertion failed"
 */
declare function assert(cond: unknown, message?: string | null | undefined): asserts cond

/**
 * Construct a regular expression instance from the given `source` pattern
 * string and any flags optionally specified by the `flags` argument.
 *
 * Supported flags:
 *  - `i`: Case-insensitive matching
 *  - `s`: DotAll - makes `.` match newline characters (default: `.` does not match newlines)
 *  - `g`: Global matching (for match() function)
 *
 *  - Throws a type error exception if `flags` is not a string or if the string
 *    in `flags` contains unrecognized regular expression flag characters.
 *  - Throws a syntax error when the pattern in `source` cannot be compiled into
 *    a valid regular expression.
 *
 * Returns the compiled regular expression value.
 *
 * @function module:core#regexp
 *
 * @param {string} source
 * The pattern string.
 *
 * @param {string} [flags]
 * The optional regular expression flags (`i`=ignore case, `s`=dotAll, `g`=global).
 *
 * @returns {RegExp}
 *
 * @example
 * regexp('foo.*bar', 'is');   // equivalent to /foo.*bar/is
 * regexp('foo.*bar', 'x');    // throws a "Type error: Unrecognized flag character 'x'" exception
 * regexp('foo.*(');           // throws a "Syntax error: Unmatched ( or \( exception"
 *
 * @example
 * // Without 's' flag, . does not match newlines
 * match("hello\nworld", /hello.world/);    // null
 *
 * @example
 * // With 's' flag, . matches newlines (dotAll behavior)
 * match("hello\nworld", /hello.world/s);   // matches
 */
declare function regexp(source: string, flags?: import('@aak-core/types').CombineStrings<'i' | 's' | 'g'> | null | undefined): RegExp

/**
 * Match the given subject against the supplied wildcard (file glob) pattern.
 *
 *  - If a truthy value is supplied as the third argument, case-insensitive
 *    matching is performed.
 *  - If a non-string value is supplied as the subject, it is converted into a
 *    string before being matched.
 *
 * Returns `true` when the value matched the given pattern, otherwise `false`.
 *
 * @declare function wildcard
 *
 * @param {*} subject
 * The subject to match against the wildcard pattern.
 *
 * @param {string} pattern
 * The wildcard pattern.
 *
 * @param {boolean} [nocase]
 * Whether to perform case-insensitive matching.
 *
 * @returns {boolean}
 *
 * @example
 * wildcard("file.txt", "*.txt");        // Returns true
 * wildcard("file.txt", "*.TXT", true);  // Returns true (case-insensitive match)
 * wildcard("file.txt", "*.jpg");        // Returns false
 */
declare function wildcard(subject: string, pattern: string, nocase?: boolean | null | undefined): boolean

/**
 * Determine the path of the source file currently being executed by ucode.
 *
 * @declare function sourcepath
 *
 * @param {number} [depth=0]
 * The depth to walk up the call stack.
 *
 * @param {boolean} [dironly]
 * Whether to return only the directory portion of the source file path.
 *
 * @returns {?string}
 *
 * @example
 * sourcepath();         // Returns the path of the currently executed file
 * sourcepath(1);        // Returns the path of the parent source file
 * sourcepath(2, true);  // Returns the directory portion of the grandparent source file path
 */
declare function sourcepath(depth?: number | null | undefined, dironly?: boolean | null | undefined): string | null

/**
 * Return the smallest value among all parameters passed to the function.
 *
 * @declare function min
 *
 * @param {...*} [val]
 * The values to compare.
 *
 * @returns {*}
 *
 * @example
 * min(5, 2.1, 3, "abc", 0.3);            // Returns 0.3
 * min(1, "abc");                         // Returns 1
 * min("1", "abc");                       // Returns "1"
 * min("def", "abc", "ghi");              // Returns "abc"
 * min(true, false);                      // Returns false
 */
declare function min<T extends number>(...val: T[]): T
declare function min<T extends string>(...val: T[]): T
declare function min<T extends boolean>(...val: T[]): T

/**
 * Return the largest value among all parameters passed to the function.
 *
 * @declare function max
 *
 * @param {...*} [val]
 * The values to compare.
 *
 * @returns {*}
 *
 * @example
 * max(5, 2.1, 3, "abc", 0.3);            // Returns 5
 * max(1, "abc");                         // Returns 1 (!)
 * max("1", "abc");                       // Returns "abc"
 * max("def", "abc", "ghi");              // Returns "ghi"
 * max(true, false);                      // Returns true
 */
declare function max<T extends number>(...val: T[]): T
declare function max<T extends string>(...val: T[]): T
declare function max<T extends boolean>(...val: T[]): T

/**
 * Decodes the given base64 encoded string and returns the decoded result.
 *
 *  - If non-whitespace, non-base64 characters are encountered, if invalid
 *    padding or trailing garbage is found, the declare function returns `null`.
 *  - If a non-string argument is given, the declare function returns `null`.
 *
 * @declare function b64dec
 *
 * @param {string} str
 * The base64 encoded string to decode.
 *
 * @returns {?string}
 *
 * @example
 * b64dec("VGhpcyBpcyBhIHRlc3Q=");         // Returns "This is a test"
 * b64dec(123);                           // Returns null
 * b64dec("XXX");                         // Returns null
 */
declare function b64dec(str: string): string | null

/**
 * Encodes the given string into base64 and returns the resulting string.
 *
 *  - If a non-string argument is given, the declare function returns `null`.
 *
 * @declare function b64enc
 *
 * @param {string} str
 * The string to encode.
 *
 * @returns {?string}
 *
 * @example
 * b64enc("This is a test");  // Returns "VGhpcyBpcyBhIHRlc3Q="
 * b64enc(123);               // Returns null
 */
declare function b64enc(str: string): string

/**
 * Returns a new array containing all unique values of the given input array.
 *
 *  - The order is preserved, and subsequent duplicate values are skipped.
 *  - If a non-array argument is given, the declare function returns `null`.
 *
 * @declare function uniq
 *
 * @param {Array} array
 * The input array.
 *
 * @returns {?Array}
 *
 * @example
 * uniq([1, true, "foo", 2, true, "bar", "foo"]);       // Returns [1, true, "foo", 2, "bar"]
 * uniq("test");                                        // Returns null
 */
declare function uniq<T>(array: ReadonlyArray<T>): T[]

/**
 * A time spec is a plain object describing a point in time, it is returned by
 * the {@link gmtime|`gmtime()`} and
 * {@link localtime|`localtime()`} functions and expected as parameter
 * by the complementary {@link timegm|`timegm()`} and
 * {@link timelocal|`timelocal()`} functions.
 *
 * When returned by `gmtime()` or `localtime()`, all members of the object will
 * be initialized, when passed as argument to `timegm()` or `timelocal()`, most
 * member values are optional.
 *
 * @property {number} sec - Seconds (0..60)
 * @property {number} min - Minutes (0..59)
 * @property {number} hour - Hours (0..23)
 * @property {number} mday - Day of month (1..31)
 * @property {number} mon - Month (1..12)
 * @property {number} year - Year (>= 1900)
 * @property {number} wday - Day of week (1..7, Sunday = 7)
 * @property {number} yday - Day of year (1-366, Jan 1st = 1)
 * @property {number} isdst - Daylight saving time in effect (yes = 1)
 */
interface TimeSpec {
  sec?: number
  min?: number
  hour?: number
  mday: number
  mon: number
  year: number
  wday: number
  yday: number
  isdst?: number
}

/**
 * Return the given epoch timestamp (or now, if omitted) as a dictionary
 * containing broken-down date and time information according to the local
 * system timezone.
 *
 * See {@link TimeSpec|`TimeSpec`} for a description of the fields.
 *
 * Note that in contrast to the underlying `localtime(3)` C library function,
 * the values for `mon`, `wday`, and `yday` are 1-based, and the `year` is
 * 1900-based.
 *
 * @declare function localtime
 *
 * @param {number} [epoch]
 * The epoch timestamp.
 *
 * @returns {TimeSpec}
 *
 * @example
 * localtime(1647953502);
 * // Returns:
 * // {
 * //     sec: 42,
 * //     min: 51,
 * //     hour: 13,
 * //     mday: 22,
 * //     mon: 3,
 * //     year: 2022,
 * //     wday: 2,
 * //     yday: 81,
 * //     isdst: 0
 * // }
 */
declare function localtime(epoch?: number | null | undefined): Required<TimeSpec>

/**
 * Like `localtime()` but interpreting the given epoch value as UTC time.
 *
 * See {@link localtime|`localtime()`} for details on the return value.
 *
 * @declare function gmtime
 *
 * @param {number} [epoch]
 * The epoch timestamp.
 *
 * @returns {TimeSpec}
 *
 * @example
 * gmtime(1647953502);
 * // Returns:
 * // {
 * //     sec: 42,
 * //     min: 51,
 * //     hour: 13,
 * //     mday: 22,
 * //     mon: 3,
 * //     year: 2022,
 * //     wday: 2,
 * //     yday: 81,
 * //     isdst: 0
 * // }
 */
declare function gmtime(epoch?: number | null | undefined): Required<TimeSpec>

/**
 * Performs the inverse operation of {@link localtime|`localtime()`}
 * by taking a broken-down date and time dictionary and transforming it into an
 * epoch value according to the local system timezone.
 *
 * The `wday` and `yday` fields of the given date time specification are
 * ignored. Field values outside of their valid range are internally normalized,
 * e.g. October 40th is interpreted as November 9th.
 *
 * Returns the resulting epoch value or null if the input date time dictionary
 * was invalid or if the date time specification cannot be represented as epoch
 * value.
 *
 * @declare function timelocal
 *
 * @param {TimeSpec} datetimespec
 * The broken-down date and time dictionary.
 *
 * @returns {?number}
 *
 * @example
 * timelocal({ "sec": 42, "min": 51, "hour": 13, "mday": 22, "mon": 3, "year": 2022, "isdst": 0 });
 * // Returns 1647953502
 */
declare function timelocal(datetimespec: import('@aak-core/types').PartialNullableDeep<TimeSpec>): Int | null

/**
 * Like `timelocal()` but interpreting the given date time specification as UTC
 * time.
 *
 * See {@link timelocal|`timelocal()`} for details.
 *
 * @declare function timegm
 *
 * @param {TimeSpec} datetimespec
 * The broken-down date and time dictionary.
 *
 * @returns {?number}
 *
 * @example
 * timegm({ "sec": 42, "min": 51, "hour": 13, "mday": 22, "mon": 3, "year": 2022, "isdst": 0 });
 * // Returns 1647953502
 */
declare function timegm(datetimespec: import('@aak-core/types').PartialNullableDeep<TimeSpec>): Int | null

/**
 * Reads the current second and microsecond value of the system clock.
 *
 * By default, the realtime clock is queried which might skew forwards or
 * backwards due to NTP changes, system sleep modes etc. If a truish value is
 * passed as argument, the monotonic system clock is queried instead, which will
 * return the monotonically increasing time since some arbitrary point in the
 * past (usually the system boot time).
 *
 * Returns a two element array containing the full seconds as the first element
 * and the nanosecond fraction as the second element.
 *
 * Returns `null` if a monotonic clock value is requested and the system does
 * not implement this clock type.
 *
 * @declare function clock
 *
 * @param {boolean} [monotonic]
 * Whether to query the monotonic system clock.
 *
 * @returns {?number[]}
 *
 * @example
 * clock();        // [ 1647954926, 798269464 ]
 * clock(true);    // [ 474751, 527959975 ]
 */
declare function clock(monotonic?: boolean | null | undefined): [Int, Int] | null

/**
 * Encodes the given byte string into a hexadecimal digit string, converting
 * the input value to a string if needed.
 *
 * @declare function hexenc
 *
 * @param {string} val
 * The byte string to encode.
 *
 * @returns {string}
 *
 * @example
 * hexenc("Hello world!\n");   // "48656c6c6f20776f726c64210a"
 */
declare function hexenc(val: string): string

/**
 * Decodes the given hexadecimal digit string into a byte string, optionally
 * skipping specified characters.
 *
 * If the characters to skip are not specified, a default of `" \t\n"` is used.
 *
 * Returns null if the input string contains invalid characters or an uneven
 * amount of hex digits.
 *
 * Returns the decoded byte string on success.
 *
 * @declare function hexdec
 *
 * @param {string} hexstring
 * The hexadecimal digit string to decode.
 *
 * @param {string} [skipchars]
 * The characters to skip during decoding.
 *
 * @returns {?string}
 *
 * @example
 * hexdec("48656c6c6f20776f726c64210a");  // "Hello world!\n"
 * hexdec("44:55:66:77:33:44", ":");      // "DUfw3D"
 */
declare function hexdec(hexstring: string, skipchars?: string | null | undefined): string | null

/**
 * Interacts with the mark and sweep garbage collector of the running ucode
 * virtual machine.
 *
 * Depending on the given `operation` string argument, the meaning of `argument`
 * and the declare function return value differs.
 *
 * The following operations are defined:
 *
 * - `collect` - Perform a complete garbage collection cycle, returns `true`.
 * - `start` - (Re-)start periodic garbage collection, `argument` is an optional
 *             integer in the range `1..65535` specifying the interval.
 *             Defaults to `1000` if omitted. Returns `true` if the periodic GC
 *             was previously stopped and is now started or if the interval
 *             changed. Returns `false` otherwise.
 * - `stop` - Stop periodic garbage collection. Returns `true` if the periodic
 *            GC was previously started and is now stopped, `false` otherwise.
 * - `count` - Count the amount of active complex object references in the VM
 *             context, returns the counted amount.
 *
 * If the `operation` argument is omitted, the default is `collect`.
 *
 * @declare function gc
 *
 * @param {string} [operation]
 * The operation to perform.
 *
 * @param {*} [argument]
 * The argument for the operation.
 *
 * @returns {?(boolean|number)}
 *
 * @example
 * gc();         // true
 * gc("start");  // true
 * gc("count");  // 42
 */
declare function gc(operation: 'start', argument?: number | null | undefined): boolean
declare function gc(operation: 'stop'): boolean
declare function gc(operation: 'count'): Int
declare function gc(operation?: 'collect' | null | undefined): true

/**
 * A parse configuration is a plain object describing options to use when
 * compiling ucode at runtime. It is expected as parameter by the
 * {@link loadfile|`loadfile()`} and
 * {@link loadstring|`loadstring()`} functions.
 *
 * All members of the parse configuration object are optional and will default
 * to the state of the running ucode file if omitted.
 *
 * @property {boolean} lstrip_blocks
 * Whether to strip whitespace preceding template directives.
 * See {@link tutorial-02-syntax.html#whitespace-handling|Whitespace handling}.
 *
 * @property {boolean} trim_blocks
 * Whether to trim trailing newlines following template directives.
 * See {@link tutorial-02-syntax.html#whitespace-handling|Whitespace handling}.
 *
 * @property {boolean} strict_declarations
 * Whether to compile the code in strict mode (`true`) or not (`false`).
 *
 * @property {boolean} raw_mode
 * Whether to compile the code in plain script mode (`true`) or not (`false`).
 *
 * @property {string[]} module_search_path
 * Override the module search path for compile time imports while compiling the
 * ucode source.
 *
 * @property {string[]} force_dynlink_list
 * List of module names assumed to be dynamic library extensions, allows
 * compiling ucode source with import statements referring to `*.so` extensions
 * not present at compile time.
 */
interface ParseConfig {
  lstrip_blocks?: boolean
  trim_blocks?: boolean
  strict_declarations?: boolean
  raw_mode?: boolean
  module_search_path?: string[]
  force_dynlink_list?: string[]
}

/**
 * Compiles the given code string into a ucode program and returns the resulting
 * program entry function.
 *
 * The optional `options` dictionary overrides parse and compile options.
 *
 *  - If a non-string `code` argument is given, it is implicitly converted to a
 *    string value first.
 *  - If `options` is omitted or a non-object value, the compile options of the
 *    running ucode program are reused.
 *
 * See {@link ParseConfig|`ParseConfig`} for known keys within the
 * `options` object. Unrecognized keys are ignored, unspecified options default
 * to those of the running program.
 *
 * Returns the compiled program entry function.
 *
 * Throws an exception on compilation errors.
 *
 * @declare function loadstring
 *
 * @param {string} code
 * The code string to compile.
 *
 * @param {ParseConfig} [options]
 * The options for compilation.
 *
 * @returns {Function}
 *
 * @example
 * let fn1 = loadstring("Hello, {{ name }}", { raw_mode: false });
 *
 * global.name = "Alice";
 * fn1(); // prints `Hello, Alice`
 *
 *
 * let fn2 = loadstring("return 1 + 2;", { raw_mode: true });
 * fn2(); // 3
 */
declare function loadstring(
  code: string,
  options?: import('@aak-core/types').PartialNullableDeep<ParseConfig> | null | undefined,
): () => unknown

/**
 * Compiles the given file into a ucode program and returns the resulting
 * program entry function.
 *
 * See {@link loadstring|`loadstring()`} for details.
 *
 * Returns the compiled program entry function.
 *
 * Throws an exception on compilation or file I/O errors.
 *
 * @declare function loadfile
 *
 * @param {string} path
 * The path of the file to compile.
 *
 * @param {ParseConfig} [options]
 * The options for compilation.
 *
 * @returns {Function}
 *
 * @example
 * loadfile("./templates/example.uc");  // declare function main() { ... }
 */
declare function loadfile<R>(path: string, options?: import('@aak-core/types').PartialNullableDeep<ParseConfig> | null | undefined): () => R

/**
 * Calls the given declare function value with a modified environment.
 *
 * The given `ctx` argument is used as `this` context for the invoked function
 * and the given `scope` value as global environment. Any further arguments are
 * passed to the invoked declare function as-is.
 *
 * When `ctx` is omitted or `null`, the declare function will get invoked with `this`
 * being `null`.
 *
 * When `scope` is omitted or `null`, the declare function will get executed with the
 * current global environment of the running program. When `scope` is set to a
 * dictionary, the dictionary is used as global declare function environment.
 *
 * When the `scope` dictionary has no prototype, the current global environment
 * will be set as prototype, means the scope will inherit from it.
 *
 * When a scope prototype is set, it is kept. This allows passing an isolated
 * (sandboxed) declare function scope without access to the global environment.
 *
 * Any further argument is forwarded as-is to the invoked declare function as function
 * call argument.
 *
 * Returns `null` if the given declare function value `fn` is not callable.
 *
 * Returns the return value of the invoked declare function in all other cases.
 *
 * Forwards exceptions thrown by the invoked function.
 *
 * @declare function call
 *
 * @param {Function} fn
 * Function value to call.
 *
 * @param {*} [ctx=null]
 * `this` context for the invoked function.
 *
 * @param {Object} [scope=null]
 * Global environment for the invoked function.
 *
 * @param {...*} [args]
 * Additional arguments to pass to the invoked function.
 *
 * @returns {*}
 *
 * @example
 * // Override this context
 * call(function() { printf("%J\n", this) });            // null
 * call(function() { printf("%J\n", this) }, null);      // null
 * call(function() { printf("%J\n", this) }, { x: 1 });  // { "x": 1 }
 * call(function() { printf("%J\n", this) }, { x: 2 });  // { "x": 2 }
 *
 * // Run with default scope
 * global.a = 1;
 * call(function() { printf("%J\n", a) });                  // 1
 *
 * // Override scope, inherit from current global scope (implicit)
 * call(function() { printf("%J\n", a) }, null, { a: 2 });  // 2
 *
 * // Override scope, inherit from current global scope (explicit)
 * call(function() { printf("%J\n", a) }, null,
 *         proto({ a: 2 }, global));                        // 2
 *
 * // Override scope, don't inherit (pass `printf()` but not `a`)
 * call(function() { printf("%J\n", a) }, null,
 *         proto({}, { printf }));                          // null
 *
 * // Forward arguments
 * x = call((x, y, z) => x * y * z, null, null, 2, 3, 4);   // x = 24
 */
declare function call<T, A extends unknown[], R>(
  fn: (this: T, ...args: A) => R,
  ctx?: T | null | undefined,
  scope?: object | null | undefined,
  ...args: A
): R

/**
 * Set or query process signal handler function.
 *
 * When invoked with two arguments, a signal specification and a signal handler
 * value, this declare function configures a new process signal handler.
 *
 * When invoked with one argument, a signal specification, this declare function returns
 * the currently configured handler for the given signal.
 *
 * The signal specification might either be an integer signal number or a string
 * value containing a signal name (with or without "SIG" prefix). Signal names
 * are treated case-insensitively.
 *
 * The signal handler might be either a callable declare function value or one of the
 * two special string values `"ignore"` and `"default"`. Passing `"ignore"` will
 * mask the given process signal while `"default"` will restore the operating
 * systems default behaviour for the given signal.
 *
 * In case a callable handler declare function is provided, it is invoked at the
 * earliest  opportunity after receiving the corresponding signal from the
 * operating system. The invoked declare function will receive a single argument, the
 * number of the signal it is invoked for.
 *
 * Note that within the ucode VM, process signals are not immediately delivered,
 * instead the VM keeps track of received signals and delivers them to the ucode
 * script environment at the next opportunity, usually before executing the next
 * byte code instruction. This means that if a signal is received while
 * performing a computationally expensive operation in C mode, such as a complex
 * regexp match, the corresponding ucode signal handler will only be invoked
 * after that operation concluded and control flow returns to the VM.
 *
 * Returns the signal handler declare function or one of the special values `"ignore"`
 * or `"default"` corresponding to the given signal specification.
 *
 * Returns `null` if an invalid signal spec or signal handler was provided.
 *
 * Returns `null` if changing the signal action failed, e.g. due to insufficient
 * permission, or when attempting to ignore a non-ignorable signal.
 *
 * @declare function signal
 *
 * @param {number|string} signal
 * The signal to query/set handler for.
 *
 * @param {Function|string} [handler]
 * The signal handler to install for the given signal.
 *
 * @returns {Function|string}
 *
 * @example
 * // Ignore signals
 * signal('INT', 'ignore');      // "ignore"
 * signal('SIGINT', 'ignore');   // "ignore" (equivalent to 'INT')
 * signal('sigterm', 'ignore');  // "ignore" (signal names are case insensitive)
 * signal(9, 'ignore');          // null (SIGKILL cannot be ignored)
 *
 * // Restore signal default behavior
 * signal('INT', 'default');     // "default"
 * signal('foobar', 'default');  // null (unknown signal name)
 * signal(-313, 'default');      // null (invalid signal number)
 *
 * // Set custom handler function
 * declare function intexit(signo) {
 *   printf("I received signal number %d\n", signo);
 *   exit(1);
 * }
 *
 * signal('SIGINT', intexit);    // returns intexit
 * signal('SIGINT') == intexit;  // true
 */
declare function signal<H extends TSignalHandler>(
  signal: import('@types-owrt/owrt/types').TSignalArg,
  handler?: H | null | undefined,
): H | null

// prettier-ignore
type TSignalHandler =
  | 'ignore'
  | 'default'
  | ((signo: import('@types-owrt/owrt/types').TSignalCode) => void)
