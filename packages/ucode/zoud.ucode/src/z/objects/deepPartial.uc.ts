/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Writeable } from 'loudash.ucode/types'
import { allocArray } from 'loudash.ucode'
import type * as z from '../../z.uc.ts'
import { array } from '../arrays/array.uc.ts'
import { _items, _rest, tuple } from '../arrays/tuple.uc.ts'
import { _value } from '../core/catch.uc.ts'
import { _catch } from '../core/catch.uc.ts'
import { type ZoudCore, _default, _prefault } from '../core/core.uc.ts'
import { defaultSchema } from '../core/default.uc.ts'
import { _options, intersection } from '../core/intersection.uc.ts'
import { nonoptional } from '../core/nonoptional.uc.ts'
import { nullable } from '../core/nullable.uc.ts'
import { optional } from '../core/optional.uc.ts'
import { _from, _to, pipe } from '../core/pipe.uc.ts'
import { prefault } from '../core/prefault.uc.ts'
import { type ZoudType, invalidZoudTypeMsg, isZoudType } from '../core/type.uc.ts'
import { union } from '../core/union.uc.ts'
import { xor } from '../core/xor.uc.ts'
import { lazy } from '../lazy.uc.ts'
import { _target, _transformFn, preprocess } from '../preprocess.uc.ts'
import { readonly } from '../readonly.uc.ts'
import { success } from '../success.uc.ts'
import { _catchall, _object } from './object.uc.ts'
import { _mode, _record } from './record.uc.ts'

export function deepPartial<V extends ZoudCore>(schema: V): DeepPartial<V>
/* @__NO_SIDE_EFFECTS__ */
export function deepPartial(schema: ZoudCore): DeepPartial<ZoudCore> {
  assert(isZoudType(schema), invalidZoudTypeMsg())

  const s = schema as ZoudType

  switch (s.name) {
    case 'object': {
      const shape: Writeable<typeof s.shape> = {}

      for (const key of keys(s.shape)) {
        const schema = s.shape[key]
        if (!schema) continue
        shape[key] = optional(deepPartial(schema))
      }

      return _object(shape, s[_catchall])
    }

    case 'record': {
      return _record(s.keyType, deepPartial(s.valueType), s[_mode])
    }

    case 'array':
      return array(deepPartial(s.element))

    case 'tuple':
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return tuple(map(s[_items], deepPartial) as any, s[_rest] ? (deepPartial(s[_rest]) as any) : s[_rest])

    case 'preprocess':
      return preprocess(s[_transformFn], deepPartial(s[_target]))

    case 'pipe':
      return pipe(deepPartial(s[_from]), deepPartial(s[_to]))

    case 'intersection':
      return intersection(deepPartial(s[_options][0]), deepPartial(s[_options][1]))

    case 'union':
    case 'discriminatedUnion':
    case 'xor': {
      const len = length(s.options)
      const opts: Writeable<typeof s.options> = allocArray(len)

      for (let idx = 0; idx < len; idx++) {
        opts[idx] = deepPartial(s.options[idx]!)
      }

      return s.name === 'xor' ? xor(opts) : union(opts)
    }

    case 'lazy':
      return lazy(() => deepPartial(s.unwrap()))

    // case 'nonnullable':
    //   return z.nonnullable(deepPartial(s.unwrap()))
    // case 'nonnullish':
    //   return z.nonnullish(deepPartial(s.unwrap()))
    case 'nonoptional':
      return nonoptional(deepPartial(s.unwrap()))
    case 'nullable':
      return nullable(deepPartial(s.unwrap()))
    case 'optional':
      return optional(deepPartial(s.unwrap()))
    case 'readonly':
      return readonly(deepPartial(s.unwrap()))

    case 'success':
      return success(deepPartial(s.unwrap()))

    case 'catch':
      return _catch(deepPartial(s.unwrap()), s[_value])
    case 'default':
      return defaultSchema(deepPartial(s.unwrap()), s[_default])
    case 'prefault':
      return prefault(deepPartial(s.unwrap()), s[_prefault])
  }
  return s
}

export type DeepPartial<S> =
  S extends z.ZoudObject<infer Shape, infer Extra> ?
    z.ZoudObject<{ -readonly [K in keyof Shape]: z.ZoudOptional<DeepPartial<Shape[K]>> }, DeepPartial<Extra>>
  : S extends z.ZoudRecord<infer K, infer V, infer Mode> ? z.ZoudRecord<K, DeepPartial<V>, Mode>
  : S extends z.ZoudArray<infer El> ? z.ZoudArray<DeepPartial<El>>
  : S extends z.ZoudTuple<infer Items, infer Rest> ? z.ZoudTuple<{ -readonly [K in keyof Items]: DeepPartial<Items[K]> }, DeepPartial<Rest>>
  : S extends z.ZoudPreprocess<infer Target, infer TransformFn> ? z.ZoudPreprocess<DeepPartial<Target>, TransformFn>
  : S extends z.ZoudPipe<infer From, infer To> ? z.ZoudPipe<DeepPartial<From>, DeepPartial<To>>
  : S extends z.ZoudIntersection<infer Left, infer Right> ? z.ZoudIntersection<DeepPartial<Left>, DeepPartial<Right>>
  : S extends z.ZoudUnion<infer Options> ? z.ZoudUnion<{ -readonly [I in keyof Options]: DeepPartial<Options[I]> }>
  : S extends z.ZoudDiscriminatedUnion<infer Options> ? z.ZoudUnion<{ -readonly [I in keyof Options]: DeepPartial<Options[I]> }>
  : S extends z.ZoudXor<infer Options> ? z.ZoudXor<{ -readonly [I in keyof Options]: DeepPartial<Options[I]> }>
  : S extends z.ZoudLazy<infer T> ? z.ZoudLazy<DeepPartial<T>>
  : // : S extends s.ZoudNonNullable<infer T> ? s.ZoudNonNullable<DeepPartial<T>>
  // : S extends s.ZoudNonNullish<infer T> ? s.ZoudNonNullish<DeepPartial<T>>
  S extends z.ZoudNonOptional<infer T> ? z.ZoudNonOptional<DeepPartial<T>>
  : S extends z.ZoudNullable<infer T> ? z.ZoudNullable<DeepPartial<T>>
  : S extends z.ZoudOptional<infer T> ? z.ZoudOptional<DeepPartial<T>>
  : S extends z.ZoudExactOptional<infer T> ? z.ZoudExactOptional<DeepPartial<T>>
  : S extends z.ZoudReadonly<infer T> ? z.ZoudReadonly<DeepPartial<T>>
  : S extends z.ZoudSuccess<infer T> ? z.ZoudSuccess<DeepPartial<T>>
  : S extends z.ZoudCatch<infer T> ? z.ZoudCatch<DeepPartial<T>>
  : S extends z.ZoudDefault<infer T> ? z.ZoudDefault<DeepPartial<T>>
  : S extends z.ZoudPrefault<infer T> ? z.ZoudPrefault<DeepPartial<T>>
  : S
