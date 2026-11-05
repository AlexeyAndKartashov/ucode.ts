import type { TUnknownObject } from '@ucode-ts/types'
import { assertIs, includes, isNaN, isNumber, isNumberLike, isPlainObject, isString, setPrototypeOf } from 'ucode-loudash'
import { UNDEFINED } from '../core/utils/consts.uc.ts'
import { createIssue } from '../core/utils/issue.uc.ts'
import { type Issue, prefixIssuesPath } from '../core/utils/issue.uc.ts'
import { _check, _optional, _parse, _type } from '../core/utils/symbols.uc.ts'
import type { MaybeGetter } from '../core/utils/unwrapGetter.uc.ts'
import { type Infer, type KnownSchema, type Schema, type SchemaBase, SchemaBaseProto, type SchemaProto } from '../core/validator.uc.ts'
import { unwrapSchemaFactory } from '../z.uc.ts'

export const recordName = 'record'
export const _mode: unique symbol = Symbol('mode')

declare module 'zoud.uc' {
  interface ZoudValidators {
    [recordName]: ZoudRecord
  }
  interface ZoudIssueData {
    RECORD_INVALID: null
    RECORD_INVALID_MISSING_KEY: null
    RECORD_INVALID_KEY: {
      issues: Issue[]
    }
  }
}

export type RecordArgKey = Schema<RecordKey>
export type RecordArgValue = Schema<RecordValue>
export type RecordKeysMode = null | 'loose' | 'partial'

type RecordKey = SchemaBase & { [_type]: PropertyKey }
type RecordValue = SchemaBase

// prettier-ignore
export type InferRecord<K extends RecordArgKey, V extends RecordArgValue, M extends RecordKeysMode> =
  M extends 'partial'
    ? Partial<Record<Infer<K>, Infer<V>>>
    : Record<Infer<K>, Infer<V>>

export interface ZoudRecord<
  K extends RecordArgKey = RecordArgKey,
  V extends RecordArgValue = RecordArgValue,
  M extends RecordKeysMode = RecordKeysMode,
> extends SchemaBase<InferRecord<K, V, M>> {
  name: typeof recordName
  keyType: K
  valueType: V
  [_mode]: M
}

function collectLiteralKeys(arg: MaybeGetter<KnownSchema>): (string | number)[] | null {
  const keys: (string | number)[] = []

  const schema = unwrapSchemaFactory(arg)

  if (schema.name === 'enum') {
    push(keys, ...schema.options)
    return keys
  }

  if (schema.name === 'literal') {
    push(keys, ...filter(schema.values, (val) => isString(val) || isNumber(val)))
    return keys
  }

  if (schema.name === 'union') {
    for (const option of schema.options) {
      const optionKeys = collectLiteralKeys(option as MaybeGetter<KnownSchema>)
      if (optionKeys === null) return null
      push(keys, ...optionKeys)
    }

    return keys
  }

  if (schema.name === 'never') {
    return keys
  }

  return null
}

const numberSchemaNames: KnownSchema['name'][] = ['ieee754', 'int', 'int32', 'int64', 'number', 'uint32', 'uint64']

function hasNumberSchema(arg: MaybeGetter<KnownSchema>): boolean {
  const schema = unwrapSchemaFactory(arg)
  const { name } = schema

  if (includes(numberSchemaNames, name)) return true

  if (name === 'union') {
    for (const opt of schema.options) {
      if (hasNumberSchema(opt as MaybeGetter<KnownSchema>)) {
        return true
      }
    }
  }

  return false
}

let prototype: SchemaProto<ZoudRecord>

export function recordFactory<const K extends RecordArgKey, const V extends RecordArgValue, const M extends RecordKeysMode>(
  key: K,
  value: V,
  mode: M,
): ZoudRecord<K, V, M>
export function recordFactory(keyType: RecordArgKey, valueType: RecordArgValue, mode: RecordKeysMode): ZoudRecord {
  prototype ??= setPrototypeOf<SchemaProto<ZoudRecord>>()(SchemaBaseProto)({
    [_type]: null as unknown as {},

    [_check](ctx, failFast, depth) {
      assertIs<ZoudRecord>(this)
      const { value } = ctx

      if (!isPlainObject(value)) {
        return ctx.addIssue(createIssue('RECORD_INVALID', { input: value }))
      }

      const newValue = failFast ? null : ({} as TUnknownObject)

      const keySchema = unwrapSchemaFactory(this.keyType, recordName, 'keyType')
      const valueSchema = unwrapSchemaFactory(this.valueType, recordName, 'valueType')
      const mode = this[_mode]

      if (mode !== 'partial') {
        const requiredKeys = uniq(collectLiteralKeys(keySchema as KnownSchema) ?? [])

        for (const key of requiredKeys) {
          if (!exists(value, key)) {
            const valRes = valueSchema[_parse](UNDEFINED, failFast, depth + 1)
            if (valRes.success) {
              newValue && (newValue[key] = valRes.value)
            } else {
              ctx.addIssue(createIssue('RECORD_INVALID_MISSING_KEY', { input: value, path: [key] }))
              if (failFast) return
            }
          }
        }
      }

      const keyTypeHasNumberSchema = hasNumberSchema(keySchema as KnownSchema)

      for (const key of keys(value)) {
        let keyRes = keySchema[_parse](key, failFast, depth + 1)
        if (!keyRes.success && keyTypeHasNumberSchema && isNumberLike(key)) {
          const numKey = +key
          if (!isNaN(numKey)) {
            keyRes = keySchema[_parse](numKey, failFast, depth + 1)
          }
        }

        const val = value[key]

        let newKey = key
        let newVal = val

        if (keyRes.success || mode === 'loose') {
          newKey = keyRes.value as PropertyKey
        } else if (!keyRes.success) {
          const path = [key]
          ctx.addIssue(createIssue('RECORD_INVALID_KEY', { input: value, path, issues: keyRes.issues }))
          if (failFast) return
        }

        if (keyRes.success) {
          const valRes = valueSchema[_parse](value[key], failFast, depth + 1)
          if (valRes.success) {
            newVal = valRes.value
          } else {
            prefixIssuesPath([key], ...valRes.issues)
            ctx.addIssue(...valRes.issues)
            if (failFast) return
          }
        } else if (mode === 'loose') {
          newVal = val
        }

        if (ctx.success && newValue) {
          newValue[newKey] = newVal
        }
      }

      if (ctx.success && newValue) {
        ctx.value = newValue
      }

      return ctx
    },
  })

  return setPrototypeOf<ZoudRecord>()(prototype)({
    name: recordName,
    [_mode]: mode,
    keyType,
    valueType,
  })
}

export function record<const K extends RecordArgKey, const V extends RecordArgValue>(keyType: K, valueType: V): ZoudRecord<K, V, null> {
  return recordFactory(keyType, valueType, null)
}

export function looseRecord<const K extends RecordArgKey, const V extends RecordArgValue>(
  keyType: K,
  valueType: V,
): ZoudRecord<K, V, 'loose'> {
  return recordFactory(keyType, valueType, 'loose')
}

export function partialRecord<const K extends RecordArgKey, const V extends RecordArgValue>(
  keyType: K,
  valueType: V,
): ZoudRecord<K, V, 'partial'> {
  return recordFactory(keyType, valueType, 'partial')
}
