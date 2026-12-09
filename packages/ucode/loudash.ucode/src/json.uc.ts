/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Json, TUnknownObject } from '../types'
import { UNDEFINED, every, isArray, isFunction, isNullable, isPlainObject, isString, isSymbol, isUndefined } from './loudash.uc.ts'
import { isInfinite, isNaN, isNumber, toIeee754 } from './numbers.uc.ts'

const literalTypes = [null, 'bool', 'object', 'int', 'string'] as const satisfies TType[]

// function isLiteralType(arg: unknown): arg is Exclude<Json, object> {
//   return index(literalTypes, type(arg)) >= 0
// }

const jsonTypes = [...literalTypes, 'array', 'object'] as const satisfies TType[]

function isJsonType(arg: unknown): arg is Exclude<Json, object> | TUnknownObject | ReadonlyArray<unknown> {
  return index(jsonTypes, type(arg)) >= 0
}

export const JSON_MAX_DEPTH = 128

export function isJson(arg: unknown, depth = 0): arg is Json {
  if (depth > JSON_MAX_DEPTH || !isJsonType(arg)) return false

  if (isArray(arg)) {
    for (const item of arg) {
      if (!isJson(item, depth + 1)) {
        return false
      }
    }

    return true
  }

  if (isPlainObject(arg)) {
    const argKeys = keys(arg)

    for (const key of argKeys) {
      if (isSymbol(key)) return false
    }

    for (const key of argKeys) {
      if (!isJson(arg[key], depth + 1)) {
        return false
      }
    }

    return true
  }

  return false
}

function serialize(
  arg: unknown,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  replacer?: ReadonlyArray<number | string> | ((this: any, key: string, value: unknown) => unknown) | null,
  depth = 0,
): unknown {
  if (depth > JSON_MAX_DEPTH) {
    die('TypeError: Converting circular structure or extreme nested JSON to string')
  }

  if (isArray(replacer)) {
    if (isPlainObject(arg) && every(replacer, (key) => isString(key) || isNumber(key))) {
      const result = {} as typeof arg

      for (const key of replacer) {
        if (!(key in arg) || isSymbol(key) || !isJsonType(arg[key])) continue

        result[key] = serialize(arg[key], replacer, depth + 1)
      }

      return result
    }

    return arg
  }

  if (isNumber(arg)) {
    if (isInfinite(arg) || isNaN(arg)) {
      return null
    }

    const ieee754Num = toIeee754(arg)

    if (isNullable(ieee754Num)) {
      die('TypeError: Do not know how to serialize a big number')
    }

    return ieee754Num
  }

  if (isArray(arg)) {
    const argParsed = 'toJSON' in arg && isFunction(arg['toJSON']) ? arg['toJSON']() : arg

    return map(argParsed, (item, idx) => {
      // prettier-ignore
      const newItem = serialize(
        replacer ? call(replacer, argParsed, null, `${idx}`, item) : item,
        replacer,
        depth + 1
      )

      return isUndefined(newItem) ? null : newItem
    })
  }

  if (isPlainObject(arg)) {
    const argParsed = 'toJSON' in arg && isFunction(arg['toJSON']) ? arg['toJSON']() : arg

    const result = {} as typeof argParsed

    for (const key of keys(arg)) {
      const value = argParsed[key]

      if (isSymbol(key)) continue

      // prettier-ignore
      const newValue = serialize(
        replacer ? call(replacer, argParsed, null, `${key}`, value) : value,
        replacer,
        depth + 1
      )

      if (isUndefined(newValue)) continue

      result[key] = newValue
    }

    return result
  }

  return isJsonType(arg) ? arg : UNDEFINED
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function deserialize(arg: unknown, reviver: (this: any, key: string, value: unknown) => unknown): unknown {
  if (isArray(arg)) {
    return map(arg, (item, idx) => {
      // prettier-ignore
      const newItem = call(
        reviver,
        arg,
        null,
        `${idx}`,
        isPlainObject(item) || isArray(item) ? deserialize(item, reviver) : item,
      )

      return isUndefined(newItem) ? null : newItem
    })
  }

  if (isPlainObject(arg)) {
    const result: TUnknownObject = {}

    for (const key of keys(arg)) {
      if (isSymbol(key)) continue

      const value = arg[key]

      // prettier-ignore
      const newValue = call(
        reviver,
        arg,
        null,
        key as string,
        isPlainObject(value) || isArray(value) ? deserialize(value, reviver) : value,
      )

      if (isUndefined(newValue)) continue

      result[key] = newValue
    }

    return result
  }

  return arg
}

const ROOT_KEY = ''

/**
 * Converts a JavaScript Object Notation (JSON) string into an object.
 * @param text A valid JSON string.
 * @param reviver A function that transforms the results. This function is called for each member of the object.
 * If a member contains nested objects, the nested objects are transformed before the parent object is.
 * @throws {Error} If `text` is not valid JSON.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parse(arg: string, reviver?: (this: any, key: string, value: unknown) => any): Json {
  let result = json(arg)

  if (!isFunction(reviver)) {
    return result
  }

  const ctx = { [ROOT_KEY]: result }

  // prettier-ignore
  result = call(
    reviver,
    ctx,
    null,
    ROOT_KEY,
    isPlainObject(result) || isArray(result) ? deserialize(result, reviver) : result,
  )

  return isUndefined(result) ? null : result
}

/**
 * Converts a JavaScript value to a JavaScript Object Notation (JSON) string.
 * @param value A JavaScript value, usually an object or array, to be converted.
 * @param replacer A function that transforms the results.
 * @param space Adds indentation, white space, and line break characters to the return-value JSON text to make it easier to read.
 * @throws {TypeError} If a circular reference or a BigInt value is found.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function stringify(value: any, replacer?: (this: any, key: string, value: unknown) => any, space?: number | null): string | null
/**
 * Converts a JavaScript value to a JavaScript Object Notation (JSON) string.
 * @param value A JavaScript value, usually an object or array, to be converted.
 * @param replacer An array of strings and numbers that acts as an approved list for selecting the object properties that will be stringified.
 * @param space Adds indentation, white space, and line break characters to the return-value JSON text to make it easier to read.
 * @throws {TypeError} If a circular reference or a BigInt value is found.
 */
export function stringify(value: unknown, replacer?: ReadonlyArray<number | string> | null, space?: number | null): string | null
export function stringify(
  value: unknown,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  replacer?: ReadonlyArray<number | string> | ((this: any, key: string, value: unknown) => any) | null,
  space?: number | null,
): string | null {
  let result

  if (isFunction(replacer)) {
    result = serialize({ [ROOT_KEY]: value }, replacer)
    result = isPlainObject(result) ? (result[ROOT_KEY] ?? null) : result
  } else {
    result = serialize(value, replacer)
  }

  if (isUndefined(result)) return null

  const spaceSuffix = isNumber(space) && space >= 0 ? `.${space}` : ''

  return sprintf(`%${spaceSuffix}J`, result)
}
