/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TUnknownObject } from 'loudash.ucode/types'
import { assertIs, isNumber, isNumberLike, isPlainObject, isString, isSymbol, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import {
  type InferIn,
  type InferOut,
  type IsAllOmittableIn,
  type IsAllOmittableOut,
  type Issue,
  UNDEFINED,
  type ZoudCore,
  ZoudCoreProto,
  _check,
  _optinExact,
  _optout,
  _out,
  _parse,
  _values,
  createIssue,
  prefixIssuesPath,
} from '../core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from '../core/type.uc.ts'
import { getterGet } from '../utils/getter.uc.ts'

export const recordName = 'record'
export const _mode: unique symbol = Symbol('mode')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [recordName]: ZoudRecord
  }
  interface ZoudIssues {
    RECORD_INVALID: null
    RECORD_INVALID_UNRECOGNIZED_KEYS: {
      keys: PropertyKey[]
    }
    RECORD_INVALID_KEY: {
      issues: Issue[]
    }
  }
}

export type RecordArgKey = ZoudCore<PropertyKey, unknown>
export type RecordArgValue = ZoudCore
export type RecordKeysMode = null | 'loose' | 'partial'

export type InferRecordOutput<
  Key extends RecordArgKey = RecordArgKey,
  Value extends RecordArgValue = RecordArgValue,
  Mode extends RecordKeysMode = RecordKeysMode,
> =
  Mode extends 'partial' ? Partial<Record<InferOut<Key>, InferOut<Value>>>
  : IsAllOmittableOut<Value> extends true ? Partial<Record<InferOut<Key>, InferOut<Value>>>
  : Record<InferOut<Key>, InferOut<Value>>

export type InferRecordInput<
  Key extends RecordArgKey = RecordArgKey,
  Value extends RecordArgValue = RecordArgValue,
  Mode extends RecordKeysMode = RecordKeysMode,
> =
  Mode extends 'partial' ? Partial<Record<InferIn<Key> & PropertyKey, InferIn<Value>>>
  : IsAllOmittableIn<Value> extends true ? Partial<Record<InferIn<Key> & PropertyKey, InferIn<Value>>>
  : Record<InferIn<Key> & PropertyKey, InferIn<Value>>

export interface ZoudRecord<
  K extends RecordArgKey = RecordArgKey,
  V extends RecordArgValue = RecordArgValue,
  M extends RecordKeysMode = RecordKeysMode,
> extends ZoudCore<InferRecordOutput<K, V, M>, InferRecordInput<K, V, M>> {
  readonly name: typeof recordName
  readonly keyType: K
  readonly valueType: V
  [_mode]: M
}

let prototype: ReturnType<typeof getRecordProto>

function getRecordProto() {
  return partialPrototypeOf<ZoudRecord>()(ZoudCoreProto)({
    [_check](ctx, failFast, depth) {
      assertIs<ZoudRecord>(this)
      const { value } = ctx

      if (!isPlainObject(value)) {
        return ctx.addIssue(createIssue('RECORD_INVALID', { input: value }))
      }

      const newValue = failFast ? null : ({} as TUnknownObject)

      const keySchema = this.keyType
      const valueSchema = this.valueType
      const mode = this[_mode]

      let unrecognizedKeys: PropertyKey[] | null = null
      const values = getterGet(keySchema[_values], keySchema)

      if (values && mode !== 'partial') {
        const handledKeys: Record<PropertyKey, null> = {}

        for (const key of values) {
          if (!isString(key) && !isNumber(key) && !isSymbol(key)) continue

          handledKeys[key] = null

          const keyRes = keySchema[_parse](key, failFast, depth)
          if (!keyRes.success) {
            ctx.addIssue(createIssue('RECORD_INVALID_KEY', { input: key, path: [key], issues: keyRes.issues }))
            if (failFast) return
          } else {
            const isPresent = exists(value, key)
            if (!isPresent && getterGet(valueSchema[_optinExact], valueSchema)) {
              continue
            }

            const rawVal = isPresent ? value[key] : UNDEFINED
            const valRes = valueSchema[_parse](rawVal, failFast, depth + 1)

            if (valRes.success) {
              if (newValue && valRes.value !== UNDEFINED) {
                newValue[keyRes.value as PropertyKey] = valRes.value
              }
            } else {
              ctx.addIssue(...prefixIssuesPath([key], ...valRes.issues))
              if (failFast) return
            }
          }
        }

        for (const key in value) {
          if (exists(handledKeys, key)) continue

          if (mode === 'loose') {
            newValue && (newValue[key] = value[key])
          } else {
            unrecognizedKeys ??= []
            push(unrecognizedKeys, key)
            if (failFast) return ctx.addIssue(createIssue('RECORD_INVALID_UNRECOGNIZED_KEYS', { input: value, keys: unrecognizedKeys }))
          }
        }
      } else {
        for (const key of keys(value)) {
          let keyRes = keySchema[_parse](key, failFast, depth)
          if (!keyRes.success && isString(key) && isNumberLike(key)) {
            const retryKeyResult = keySchema[_parse](+key, failFast, depth)
            if (retryKeyResult.success) {
              keyRes = retryKeyResult
            }
          }

          if (!keyRes.success) {
            if (mode === 'loose') {
              // Pass through unchanged
              newValue && (newValue[key] = value[key])
            } else if (values) {
              unrecognizedKeys ??= []
              push(unrecognizedKeys, key)
            } else {
              // "strict" behavior
              ctx.addIssue(createIssue('RECORD_INVALID_KEY', { input: key, path: [key], issues: keyRes.issues }))
              if (failFast) return
            }

            continue
          }

          const valRes = valueSchema[_parse](value[key], failFast, depth + 1)
          if (valRes.success) {
            newValue && (newValue[keyRes.value as PropertyKey] = valRes.value)
          } else {
            ctx.addIssue(...prefixIssuesPath([key], ...valRes.issues))
            if (failFast) return
          }
        }
      }

      if (unrecognizedKeys && length(unrecognizedKeys)) {
        ctx.addIssue(createIssue('RECORD_INVALID_UNRECOGNIZED_KEYS', { input: value, keys: unrecognizedKeys }))
        if (failFast) return
      }

      if (ctx.success && newValue) {
        ctx.value = newValue
      }

      return ctx
    },
  })
}

export function _record<const K extends RecordArgKey, const V extends RecordArgValue, const M extends RecordKeysMode>(
  key: K,
  value: V,
  mode: M,
): ZoudRecord<K, V, M>
/* @__NO_SIDE_EFFECTS__ */
export function _record(keyType: RecordArgKey, valueType: RecordArgValue, mode: RecordKeysMode): ZoudRecord {
  assert(isZoudType(keyType), invalidZoudTypeMsg(recordName, 'keyType'))
  assert(isZoudType(valueType), invalidZoudTypeMsg(recordName, 'valueType'))

  prototype ??= getRecordProto()

  return setPrototypeOf<ZoudRecord>()(prototype)({
    name: recordName,
    [_mode]: mode,
    keyType,
    valueType,
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function record<const K extends RecordArgKey, const V extends RecordArgValue>(keyType: K, valueType: V): ZoudRecord<K, V, null> {
  return _record(keyType, valueType, null)
}

/* @__NO_SIDE_EFFECTS__ */
export function looseRecord<const K extends RecordArgKey, const V extends RecordArgValue>(
  keyType: K,
  valueType: V,
): ZoudRecord<K, V, 'loose'> {
  return _record(keyType, valueType, 'loose')
}

/* @__NO_SIDE_EFFECTS__ */
export function partialRecord<const K extends RecordArgKey, const V extends RecordArgValue>(
  keyType: K,
  valueType: V,
): ZoudRecord<K, V, 'partial'> {
  return _record(keyType, valueType, 'partial')
}
