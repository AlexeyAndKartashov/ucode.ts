import type { ReadonlyUnwrap } from '@ucode-ts/types'
import { preallocArray } from 'ucode-loudash'
import type * as s from '../schemas.uc.d.ts'
import * as z from '../z.uc.ts'
import { _rest, _tuple } from '../arrays/tuple.uc.ts'
import { _value } from '../core/catch.uc.ts'
import { _options } from '../core/intersection.uc.ts'
import { _default, _prefault, _schema } from '../core/utils/symbols.uc.ts'
import type { KnownSchema, Schema, SchemaBase } from '../core/validator.uc.ts'
import { _catchall, objectFactory } from './object.uc.ts'
import { _mode, recordFactory } from './record.uc.ts'

export function deepPartial<V extends Schema>(schema: V): DeepPartial<V>
export function deepPartial(schema: Schema): DeepPartial<SchemaBase> {
  const s = z.unwrapSchemaFactory(schema) as KnownSchema

  switch (s.name) {
    case 'object': {
      const shape: typeof s.shape = {}

      for (const key of keys(s.shape)) {
        const schema = s.shape[key]
        if (!schema) continue
        shape[key] = z.optional(deepPartial(schema))
      }

      switch (s[_catchall]) {
        case 'strip':
        case 'loose':
        case 'strict':
          return objectFactory(shape, s[_catchall])
        default:
          return objectFactory(shape, deepPartial(s[_catchall]))
      }
    }

    case 'record': {
      return recordFactory(s.keyType, deepPartial(s.valueType), s[_mode])
    }

    case 'array':
      return z.array(deepPartial(s.element))

    case 'tuple': {
      const len = length(s[_tuple])
      const tpl: (typeof s)[typeof _tuple] = preallocArray(len)

      for (let idx = 0; idx < len; idx++) {
        tpl[idx] = deepPartial(s[_tuple][idx]!)
      }

      return z.tuple(tpl, s[_rest] ? deepPartial(s[_rest]) : s[_rest])
    }

    case 'intersection':
      return z.intersection(deepPartial(s[_options][0]), deepPartial(s[_options][1]))

    case 'union':
    case 'discriminatedUnion':
    case 'xor': {
      const len = length(s.options)
      const opts: ReadonlyUnwrap<typeof s.options> = preallocArray(len)

      for (let idx = 0; idx < len; idx++) {
        opts[idx] = deepPartial(s.options[idx]!)
      }

      return s.name === 'xor' ? z.xor(opts) : z.union(opts)
    }

    case 'nonnullable':
      return z.nonnullable(deepPartial(s[_schema]))
    case 'nonnullish':
      return z.nonnullish(deepPartial(s[_schema]))
    case 'nonoptional':
      return z.nonoptional(deepPartial(s[_schema]))
    case 'nullable':
      return z.nullable(deepPartial(s[_schema]))
    case 'nullish':
      return z.nullish(deepPartial(s[_schema]))
    case 'optional':
      return z.optional(deepPartial(s[_schema]))
    case 'readonly':
      return z.readonly(deepPartial(s[_schema]))

    case 'catch':
      return z.catch(deepPartial(s[_schema]), s[_value])
    case 'default':
      return z.default(deepPartial(s[_schema]), s[_default])
    case 'prefault':
      return z.prefault(deepPartial(s[_schema]), s[_prefault])
  }
  return s
}

export type DeepPartial<S> =
  S extends (() => infer T extends SchemaBase) ? DeepPartial<T>
  : S extends s.ZoudObject<infer Shape, infer Extra> ?
    s.ZoudObject<{ -readonly [K in keyof Shape]: s.ZoudOptional<DeepPartial<Shape[K]>> }, DeepPartial<Extra>>
  : S extends s.ZoudRecord<infer K, infer V, infer Mode> ? s.ZoudRecord<K, DeepPartial<V>, Mode>
  : S extends s.ZoudArray<infer El> ? s.ZoudArray<DeepPartial<El>>
  : S extends s.ZoudTuple<infer Items, infer Rest> ? s.ZoudTuple<{ -readonly [K in keyof Items]: DeepPartial<Items[K]> }, DeepPartial<Rest>>
  : S extends s.ZoudIntersection<infer Left, infer Right> ? s.ZoudIntersection<DeepPartial<Left>, DeepPartial<Right>>
  : S extends s.ZoudUnion<infer Options> ? s.ZoudUnion<{ -readonly [I in keyof Options]: DeepPartial<Options[I]> }>
  : S extends s.ZoudDiscriminatedUnion<infer Options> ? s.ZoudUnion<{ -readonly [I in keyof Options]: DeepPartial<Options[I]> }>
  : S extends s.ZoudXor<infer Options> ? s.ZoudXor<{ -readonly [I in keyof Options]: DeepPartial<Options[I]> }>
  : S extends s.ZoudNonNullable<infer T> ? s.ZoudNonNullable<DeepPartial<T>>
  : S extends s.ZoudNonNullish<infer T> ? s.ZoudNonNullish<DeepPartial<T>>
  : S extends s.ZoudNonOptional<infer T> ? s.ZoudNonOptional<DeepPartial<T>>
  : S extends s.ZoudNullable<infer T> ? s.ZoudNullable<DeepPartial<T>>
  : S extends s.ZoudNullish<infer T> ? s.ZoudNullish<DeepPartial<T>>
  : S extends s.ZoudOptional<infer T> ? s.ZoudOptional<DeepPartial<T>>
  : S extends s.ZoudReadonly<infer T> ? s.ZoudReadonly<DeepPartial<T>>
  : S extends s.ZoudCatch<infer T> ? s.ZoudCatch<DeepPartial<T>>
  : S extends s.ZoudDefault<infer T> ? s.ZoudDefault<DeepPartial<T>>
  : S extends s.ZoudPrefault<infer T> ? s.ZoudPrefault<DeepPartial<T>>
  : S
