/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybeArray, TUnknownObject } from 'loudash.ucode/types'
import { JSON_MAX_DEPTH, assertIs, clone, isArray, isPlainObject } from 'loudash.ucode'
import { buildExpected } from '../utils/buildExpectedString.ts'
import { type GetterGet, type MaybeGetter, getterGet } from '../utils/getter.uc.ts'
import { type ZoudCatch, _catch } from './catch.uc.ts'
import { type ZoudCheck, type ZoudCheckFn, addChecksToSchema, handleChecks } from './check.uc.ts'
import { type ZoudDefault, defaultSchema } from './default.uc.ts'
import { type ZoudExactOptional, exactOptional } from './exactOptional.uc.ts'
import { type ZoudIntersection, intersection } from './intersection.uc.ts'
// import { type ZoudNonNullable, nonnullable } from './nonnullable.uc.ts'
// import { type ZoudNonNullish, nonnullish } from './nonnullish.uc.ts'
import { type ZoudNonOptional, nonoptional } from './nonoptional.uc.ts'
import { type ZoudNullable, nullable } from './nullable.uc.ts'
// import { type ZoudNullish, nullish } from './nullish.uc.ts'
import { type ZoudOptional, optional } from './optional.uc.ts'
import { type ZoudOverwriteFn, overwrite } from './overwrite.uc.ts'
import { type ZoudPipe, pipe } from './pipe.uc.ts'
import { type ZoudPrefault, prefault } from './prefault.uc.ts'
import { type ZoudRefineFn, type ZoudRefineParams, refine } from './refine.uc.ts'
import { type ZoudSuperRefineFn, type ZoudSuperRefineParams, superRefine } from './superRefine.uc.ts'
import { type TransformFn, type ZoudTransform, transform } from './transform.uc.ts'
import { isZoudType } from './type.uc.ts'
import { type ZoudUnion, union } from './union.uc.ts'
import { UNDEFINED } from './utils/consts.uc.ts'
import { type Ctx, createCtx } from './utils/context.uc.ts'
import { createIssue } from './utils/issue.uc.ts'
import {
  _check,
  _checks,
  _crossClonesState,
  _ctx,
  _default,
  _getSchema,
  _hasChecks,
  _hasWhenableChecks,
  _in,
  _nullable,
  _optin,
  _optinExact,
  _optout,
  _out,
  _parse,
  _prefault,
  _propValues,
  _schema,
  _values,
} from './utils/symbols.uc.ts'
import type { ParseResult, SchemaLiteralValues, SchemaPropValues } from './utils/types.uc.ts'
import { proxyProp } from './utils/utils.uc.ts'
import { type ZoudXor, xor } from './xor.uc.ts'

export * from './utils/consts.uc.ts'
export * from './utils/context.uc.ts'
export * from './utils/issue.uc.ts'
export * from './utils/symbols.uc.ts'
export * from './utils/types.uc.ts'

declare module 'zoud.ucode' {
  interface ZoudIssues {
    NONNULLABLE_INVALID: null
    REQUIRED: {
      expected: RequiredExpected
    }
  }
}

export type RequiredExpected = MaybeArray<string | SchemaLiteralValues, false> | { [k: string]: RequiredExpected }

export type InferOut<S> = S extends { [_out]: infer Out } ? Out : never
export type InferIn<S> = S extends { [_in]: infer In } ? In : never
export type { InferOut as Infer }

// prettier-ignore
export interface ZoudCore<O = unknown, I = unknown> {
  name: string
  [_out]: O
  [_in]: I

  [_schema]?: ZoudCore
  [_getSchema]<Self extends ZoudCore>(this: Self): ZoudCore | null

  [_nullable]: MaybeGetter<boolean, ZoudCore>
  [_optinExact]: MaybeGetter<boolean, ZoudCore>
  [_optin]: MaybeGetter<boolean, ZoudCore>
  [_optout]: MaybeGetter<boolean, ZoudCore>

  [_default]: MaybeGetter<O | undefined, ZoudCore>
  default<Self extends ZoudCore>(this: Self, arg: MaybeGetter<InferOut<Self>>): ZoudDefault<Self>
  [_prefault]: MaybeGetter<I | undefined, ZoudCore>
  prefault<Self extends ZoudCore>(this: Self, arg: MaybeGetter<InferIn<Self>>): ZoudPrefault<Self>

  [_parse]<Self extends ZoudCore>(this: Self, arg: unknown, failFast: boolean, depth: number): Ctx
  [_hasWhenableChecks]?: boolean
  [_check](tctx: Ctx, failFast: boolean, depth: number): void
  [_checks]?: Array<ZoudCheck>
  check<Self extends ZoudCore>(this: Self, ...checks: Array<ZoudCheck<InferOut<Self>> | ZoudCheckFn<InferOut<Self>>>): Self
  [_hasChecks](): boolean

  validate<Self extends ZoudCore>(this: Self, arg: unknown): arg is InferOut<Self>
  safeParse<Self extends ZoudCore>(this: Self, arg: unknown): ParseResult<InferOut<Self>>
  parse<Self extends ZoudCore>(this: Self, arg: unknown): InferOut<Self>

  clone<Self extends ZoudCore>(this: Self/* , data?: Partial<Self> */): Self
  overwrite<Self extends ZoudCore>(this: Self, fn: ZoudOverwriteFn<InferOut<Self>>): Self
  refine<Self extends ZoudCore>(this: Self, fn: ZoudRefineFn<InferOut<Self>>, params?: ZoudRefineParams | null | undefined): Self
  superRefine<Self extends ZoudCore>(this: Self, fn: ZoudSuperRefineFn<InferOut<Self>>, params?: ZoudSuperRefineParams | null | undefined): Self
  catch<Self extends ZoudCore>(this: Self, val: MaybeGetter<InferOut<Self>>): ZoudCatch<Self>

  apply<Self extends ZoudCore, Result extends ZoudCore, Args extends unknown[] = unknown[]>(
    this: Self,
    cb: (schema: NoInfer<Self>, ...args: Args) => Result,
    ...args: NoInfer<Args>
  ): NoInfer<Result>

  and<Self extends ZoudCore, V extends ZoudCore>(this: Self, schema: V): ZoudIntersection<Self, V>
  or<Self extends ZoudCore, V extends ZoudCore>(this: Self, schema: V): ZoudUnion<[Self, V]>
  xor<Self extends ZoudCore, V extends ZoudCore>(this: Self, schema: V): ZoudXor<[Self, V]>

  [_crossClonesState]?: {
    values?: SchemaLiteralValues | null
    propValues?: SchemaPropValues | null
  } & TUnknownObject

  [_values]: MaybeGetter<SchemaLiteralValues | null, ZoudCore>
  [_propValues]: MaybeGetter<SchemaPropValues | null, ZoudCore>

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pipe<Self extends ZoudCore, To extends ZoudCore<any, InferOut<Self>>>(this: Self, schemaTo: To | ZoudCore<any, InferOut<Self>>): ZoudPipe<Self, To>
  transform<Self extends ZoudCore, I extends InferOut<Self>, O>(this: Self, transformFn: TransformFn<I, O>): ZoudPipe<Self, ZoudTransform<O, I>>

  brand<Self extends ZoudCore, const B extends string, const D extends BrandDir = "inout">(this: Self, brand: B, dir?: D): ZoudBrand<Self, B, D>

  // nullish<Self extends ZoudType>(this: Self): ZoudNullish<Self>
  nullish<Self extends ZoudCore>(this: Self): ZoudOptional<ZoudNullable<Self>>
  nullable<Self extends ZoudCore>(this: Self): ZoudNullable<Self>
  optional<Self extends ZoudCore>(this: Self): ZoudOptional<Self>
  exactOptional<Self extends ZoudCore>(this: Self): ZoudExactOptional<Self>
  // nonnullish<Self extends ZoudType>(this: Self): ZoudNonNullish<Self>
  // nonnullable<Self extends ZoudType>(this: Self): ZoudNonNullable<Self>
  nonoptional<Self extends ZoudCore>(this: Self): ZoudNonOptional<Self>

  // array<Self extends Validator>(this: Self): ZoudArray<Self>
}

type OptInSchema = { [_optin]: MaybeGetter<true> }
type OptOutSchema = { [_optout]: MaybeGetter<true> }
type OptInExactSchema = { [_optinExact]: MaybeGetter<true> }

export type IsAnyOptIn<T extends ZoudCore> = true extends GetterGet<T[typeof _optin]> ? true : false
export type IsAnyOptOut<T extends ZoudCore> = true extends GetterGet<T[typeof _optout]> ? true : false
export type IsAnyOptInExact<T extends ZoudCore> = true extends GetterGet<T[typeof _optinExact]> ? true : false

export type IsAllOptIn<T extends ZoudCore> = [T] extends [OptInSchema] ? true : false
export type IsAllOptOut<T extends ZoudCore> = [T] extends [OptOutSchema] ? true : false
export type IsAllOptInExact<T extends ZoudCore> = [T] extends [OptInExactSchema] ? true : false

export type IsAllOmittableIn<T extends ZoudCore> = [T] extends [OptInSchema | OptInExactSchema] ? true : false
export type IsAnyOmittableIn<T extends ZoudCore> = true extends IsAnyOptIn<T> | IsAnyOptInExact<T> ? true : false

export type IsAllOmittableOut<T extends ZoudCore> = [T] extends [OptOutSchema | OptInExactSchema] ? true : false
export type IsAnyOmittableOut<T extends ZoudCore> = true extends IsAnyOptOut<T> | IsAnyOptInExact<T> ? true : false

declare const _brand: unique symbol
export type BrandDir = 'in' | 'out' | 'inout'
export type Brand<T extends PropertyKey = PropertyKey> = {
  [_brand]: { [k in T]: true }
}
export type ZoudBrand<T extends ZoudCore, B extends PropertyKey = PropertyKey, D extends BrandDir = 'out'> = T &
  (D extends 'inout' ? { [_in]: InferIn<T> & Brand<B>; [_out]: InferOut<T> & Brand<B> }
  : D extends 'in' ? { [_in]: InferIn<T> & Brand<B> }
  : { [_out]: InferOut<T> & Brand<B> })

export const MAX_DEPTH = JSON_MAX_DEPTH

export const ZoudCoreProto = {
  // name: 'core',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [_out]: null as any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [_in]: null as any,

  [_getSchema]() {
    return isZoudType(this[_schema]) ? this[_schema] : null
  },

  [_optinExact]() {
    const s = this[_getSchema]()
    this[_optinExact] = s ? getterGet(s[_optinExact], s) : false
    return this[_optinExact]
  },

  [_optin]() {
    const s = this[_getSchema]()
    this[_optin] = s ? getterGet(s[_optin], s) : false
    return this[_optin]
  },

  [_optout]() {
    const s = this[_getSchema]()
    this[_optout] = s ? getterGet(s[_optout], s) : false
    return this[_optout]
  },

  [_nullable]() {
    const s = this[_getSchema]()
    this[_nullable] = s ? getterGet(s[_nullable], s) : false
    return this[_nullable]
  },

  [_default]() {
    assertIs<ZoudCore>(this)
    const s = this[_getSchema]()
    return s ? proxyProp(this, s, _default) : (this[_default] = UNDEFINED)
  },

  [_prefault]() {
    assertIs<ZoudCore>(this)
    const s = this[_getSchema]()
    return s ? proxyProp(this, s, _prefault) : (this[_prefault] = UNDEFINED)
  },

  default(val) {
    return defaultSchema(this, val)
  },

  prefault(val) {
    return prefault(this, val)
  },

  [_values]() {
    const s = this[_getSchema]()
    this[_crossClonesState] ??= {}

    if (!('values' in this[_crossClonesState])) {
      this[_crossClonesState].values = s ? getterGet(s[_values], s) : null
    }

    return this[_crossClonesState].values ?? null
  },

  [_propValues]() {
    const s = this[_getSchema]()
    this[_crossClonesState] ??= {}

    if (!('propValues' in this[_crossClonesState])) {
      this[_crossClonesState].propValues = s ? getterGet(s[_propValues], s) : null
    }

    return this[_crossClonesState].propValues ?? null
  },

  // abstract
  // [_check](arg, failFast, depth) {},

  [_parse](arg, failFast, depth) {
    assert(depth < MAX_DEPTH, `ZoudRuntimeError: Maximum schema depth (${MAX_DEPTH}) exceeded. Possible circular reference.`)

    if (arg === UNDEFINED) {
      const defVal = getterGet(this[_default], this)
      if (defVal !== UNDEFINED) {
        return createCtx(defVal)
      } else {
        arg = getterGet(this[_prefault], this)
      }
    }

    const ctx = createCtx(arg)

    if (ctx.value === UNDEFINED) {
      // ctx.value = null
      if (!getterGet(this[_optin], this)) {
        ctx.addIssue(createIssue('REQUIRED', { input: null, expected: buildExpected(this) }))
      }
    } else if (ctx.value === null) {
      if (!getterGet(this[_nullable], this)) {
        ctx.addIssue(createIssue('NONNULLABLE_INVALID', { input: null }))
      }
    } else {
      this[_check](ctx, failFast, depth)
    }

    const parseIsSuccess = ctx.success
    if (!parseIsSuccess && !this[_hasWhenableChecks]) return ctx

    handleChecks(this, ctx, failFast, depth)

    parseFinalize(this, ctx)

    return ctx
  },

  validate(arg): arg is InferOut<typeof _self> {
    const _self = this
    return this[_parse](arg, true, 0).success
  },

  safeParse(arg) {
    const _self = this
    const { success, issues, value } = this[_parse](arg, false, 0)

    if (success) {
      return {
        success,
        data: (value === UNDEFINED ? null : value) as InferOut<typeof _self>,
      }
    }

    return {
      success,
      issues,
    }
  },

  parse(arg) {
    const res = this.safeParse(arg)

    if (!res.success) die(res)
    return res.data
  },

  clone() {
    const s = clone(this)
    for (const k of keys(s)) {
      if (k === _crossClonesState) continue

      const v = s[k]
      if (isArray(v) || isPlainObject(v)) {
        s[k] = clone(v)
      }
    }

    return s
  },

  [_hasChecks]() {
    return !!(this[_checks] && length(this[_checks]))
  },

  check(...checks) {
    return addChecksToSchema(this.clone(), ...checks)
  },

  overwrite(fn) {
    return this.check(overwrite(fn))
  },

  refine(fn, params) {
    return this.check(refine(fn, params))
  },

  superRefine(fn, params) {
    return this.check(superRefine(fn, params))
  },

  catch(val) {
    return _catch(this, val)
  },

  apply(cb, ...args) {
    return cb(this, ...args)
  },

  and(schema) {
    return intersection(this, schema)
  },

  or(schema) {
    return union([this, schema])
  },

  xor(schema) {
    return xor([this, schema])
  },

  pipe(s) {
    return pipe(this, s)
  },

  transform(fn) {
    return pipe(this, transform(fn))
  },

  brand() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return this as any
    // return this.clone() as any
  },

  // nullish() {
  //   return nullish(this)
  // },

  nullish() {
    return optional(nullable(this))
  },

  nullable() {
    return nullable(this)
  },

  optional() {
    return optional(this)
  },

  exactOptional() {
    return exactOptional(this)
  },

  // nonnullish() {
  //   return nonnullish(this)
  // },

  // nonnullable() {
  //   return nonnullable(this)
  // },

  nonoptional() {
    return nonoptional(this)
  },

  // array() {
  //   return array(this)
  // },
} satisfies Omit<ZoudCore, 'name' | typeof _check>

export function parseFinalize(schema: ZoudCore, ctx: Ctx): void {
  if (ctx.success && ctx.value === UNDEFINED && !getterGet(schema[_optout], schema)) {
    ctx.addIssue(createIssue('REQUIRED', { input: null, expected: buildExpected(schema) }))
  }
}

export interface ZoudCoreWrapper<S extends ZoudCore = ZoudCore, O = unknown, I = unknown> extends Omit<
  ZoudCore<O, I>,
  typeof _default | typeof _prefault
> {
  [_nullable]: S[typeof _nullable]
  [_optinExact]: S[typeof _optinExact]
  [_optin]: S[typeof _optin]
  [_optout]: S[typeof _optout]
  [_default]: S[typeof _default]
  [_prefault]: S[typeof _prefault]

  [_schema]: S
  unwrap<Self extends ZoudCoreWrapper>(this: Self): S
}
