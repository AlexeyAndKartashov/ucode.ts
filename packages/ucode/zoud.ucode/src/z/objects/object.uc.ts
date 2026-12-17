/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Assign, IsAny, Pretty, TUnknownObject, Writeable } from 'loudash.ucode/types'
import { allocArray, assertIs, isPlainObject, isString, objectHasKeys, partialPrototypeOf, setPrototypeOf, toString } from 'loudash.ucode'
import {
  type InferIn,
  type InferOut,
  type IsAllOmittableIn,
  type IsAllOmittableOut,
  type SchemaPropValues,
  UNDEFINED,
  type ZoudCore,
  ZoudCoreProto,
  _check,
  _crossClonesState,
  _default,
  _hasChecks,
  _in,
  _nullable,
  _optin,
  _optinExact,
  _optout,
  _out,
  _parse,
  _prefault,
  _propValues,
  _values,
  createIssue,
  prefixIssuesPath,
} from '../core/core.uc.ts'
import { type ZoudExactOptional, exactOptional } from '../core/exactOptional.uc.ts'
import { type ZoudNonOptional, nonoptional } from '../core/nonoptional.uc.ts'
import { type ZoudOptional, optional } from '../core/optional.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from '../core/type.uc.ts'
import { type ToEnum, type ZoudEnum, _enum } from '../enum.uc.ts'
import { never } from '../never.uc.ts'
import { unknown } from '../unknown.uc.ts'
import { getterGet } from '../utils/getter.uc.ts'

export const objectName = 'object'
export const _catchall: unique symbol = Symbol('catchall')
export const _config: unique symbol = Symbol('_config')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [objectName]: ZoudObject
  }
  interface ZoudIssues {
    OBJECT_INVALID: null
    OBJECT_INVALID_UNRECOGNIZED_KEYS: {
      keys: PropertyKey[]
    }
  }
}

export type ObjectShape = Readonly<{ [k: string]: ZoudCore }>
// export type ObjectArgCatchAll = 'strip' | 'strict' | 'loose' | ZoudCore
type ZoudObjectConfig = { [_out]: Record<string, unknown>; [_in]: Record<string, unknown> }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ObjectShapeLoose = Record<string, any>

export type ConfigLoose = {
  [_out]: Record<string, unknown>
  [_in]: Record<string, unknown>
}
export type ConfigStrict = {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  [_out]: {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  [_in]: {}
}
export type ConfigStrip = {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  [_out]: {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  [_in]: {}
}

// prettier-ignore
type InferObjectOutput<T extends ObjectShapeLoose, Extra extends Record<string, unknown>> =
  string extends keyof T
    ? IsAny<T[keyof T]> extends true
      ? Record<string, unknown>
      : { [k in string]: InferOut<T[keyof T]> }
    : keyof (T & Extra) extends never
      ? Record<string, never>
      : Pretty<
          & { -readonly [k in keyof T as IsAllOmittableOut<T[k]> extends true ? never : k]: InferOut<T[k]> }
          & { -readonly [k in keyof T as IsAllOmittableOut<T[k]> extends true ? k : never]?: InferOut<T[k]> }
          & Extra
        >

// prettier-ignore
type InferObjectInput<T extends ObjectShapeLoose, Extra extends Record<string, unknown>> =
  string extends keyof T
    ? IsAny<T[keyof T]> extends true
      ? Record<string, unknown>
      : { [k in string]: InferIn<T[keyof T]> }
    : keyof (T & Extra) extends never
      ? Record<string, never>
      : Pretty<
          & { -readonly [k in keyof T as IsAllOmittableIn<T[k]> extends true ? never : k]: InferOut<T[k]> }
          & { -readonly [k in keyof T as IsAllOmittableIn<T[k]> extends true ? k : never]?: InferOut<T[k]> }
          & Extra
        >

type InferCatchAll<T extends ZoudCore> = {
  [_out]: { [k: string]: InferOut<T> }
  [_in]: { [k: string]: InferIn<T> }
}

export interface ZoudObject<S extends ObjectShape = ObjectShape, C extends ZoudObjectConfig = ZoudObjectConfig> extends ZoudCore<
  InferObjectOutput<S, C[typeof _out]>,
  InferObjectInput<S, C[typeof _in]>
> {
  readonly name: typeof objectName
  readonly shape: Writeable<S>

  [_config]: C
  [_catchall]: (ZoudObjectConfig & ZoudCore) | null

  [_crossClonesState]: {
    propValues?: SchemaPropValues | null
  }

  catchall<Self extends ZoudObject, const C extends ZoudCore>(this: Self, catchall: C): ZoudObject<Self['shape'], InferCatchAll<C>>

  keyof<Self extends ZoudObject>(this: Self): ZoudEnum<ToEnum<keyof Self['shape'] & string>>

  loose<Self extends ZoudObject>(this: Self): ZoudObject<Self['shape'], ConfigLoose>
  /** @deprecated Use `z.looseObject()` or `.loose()` instead. */
  passthrough<Self extends ZoudObject>(this: Self): ZoudObject<Self['shape'], ConfigLoose>

  strict<Self extends ZoudObject>(this: Self): ZoudObject<Self['shape'], ConfigStrict>

  strip<Self extends ZoudObject>(this: Self): ZoudObject<Self['shape'], ConfigStrip>

  extend<Self extends ZoudObject, U extends ObjectShape>(
    this: Self,
    shape: U,
  ): ZoudObject<Assign<Self['shape'], Writeable<U>>, Self[typeof _config]>

  pick<Self extends ZoudObject, M extends Mask<Self['shape']>>(
    this: Self,
    mask: M & Record<Exclude<keyof M, keyof Self['shape']>, never>,
  ): ZoudObject<Pretty<Pick<Self['shape'], Extract<keyof Self['shape'], keyof M>>>, Self[typeof _config]>

  omit<Self extends ZoudObject, M extends Mask<Self['shape']>>(
    this: Self,
    mask: M & Record<Exclude<keyof M, keyof Self['shape']>, never>,
  ): ZoudObject<Pretty<Omit<Self['shape'], Extract<keyof Self['shape'], keyof M>>>, Self[typeof _config]>

  partial: typeof partial

  exactPartial: typeof exactPartial

  required: typeof required

  // // todo
  // safeExtend_typeLevel<
  //   Self extends ZoudObject,
  //   const E extends ObjectArg,
  //   Shape extends ObjectArg = Pretty<
  //     & Omit<Self['shape'], keyof E>
  //     & Omit<E, keyof Self['shape']>
  //     & { [K in keyof (E | Self['shape'])]: Infer<E[K]> extends Infer<Self['shape'][K]> ? E[K] : never }
  //   >
  // >(this: Self, shape: E & { [K in keyof Shape as [Shape[K]] extends [never] ? K : never]: never }): ZoudObject<Shape, Self[typeof _catchall]>
}

type Mask<S extends object = object> = { [K in keyof S]?: true }

function partial<
  Self extends ZoudObject,
  NewShape extends ObjectShape = { -readonly [k in keyof Self['shape']]: ZoudOptional<Self['shape'][k]> },
>(this: Self, mask?: null | undefined): ZoudObject<NewShape, Self[typeof _config]>
function partial<
  Self extends ZoudObject,
  M extends Mask<Self['shape']>,
  NewShape extends ObjectShape = {
    -readonly [k in keyof Self['shape']]: M[k] extends true ? ZoudOptional<Self['shape'][k]> : Self['shape'][k]
  },
>(this: Self, mask: M & Record<Exclude<keyof M, keyof Self['shape']>, never>): ZoudObject<NewShape, Self[typeof _config]>
function partial(this: ZoudObject, mask?: Mask | null | undefined): ZoudObject {
  assert(!this[_hasChecks](), refinementsExistsMsg('partial'))

  const shape: ObjectShapeLoose = { ...this.shape }

  if (mask) {
    for (const key of keys(mask)) {
      assert(exists(this.shape, key), unrecognizedKeyMsg(key))

      if (mask[key as keyof typeof mask]) {
        shape[key] = optional(this.shape[key]!)
      }
    }
  } else {
    for (const key of keys(this.shape)) {
      const schema = this.shape[key]
      if (!schema) continue
      shape[key] = optional(schema)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return /* @__PURE__ */ _object(shape as any, this[_catchall] as any)
}

function exactPartial<
  Self extends ZoudObject,
  NewShape extends ObjectShape = { -readonly [k in keyof Self['shape']]: ZoudExactOptional<Self['shape'][k]> },
>(this: Self, mask?: null | undefined): ZoudObject<NewShape, Self[typeof _config]>
function exactPartial<
  Self extends ZoudObject,
  M extends Mask<Self['shape']>,
  NewShape extends ObjectShape = {
    -readonly [k in keyof Self['shape']]: M[k] extends true ? ZoudExactOptional<Self['shape'][k]> : Self['shape'][k]
  },
>(this: Self, mask: M & Record<Exclude<keyof M, keyof Self['shape']>, never>): ZoudObject<NewShape, Self[typeof _config]>
function exactPartial(this: ZoudObject, mask?: Mask | null | undefined): ZoudObject {
  assert(!this[_hasChecks](), refinementsExistsMsg('partial'))

  const shape: ObjectShapeLoose = {}

  if (mask) {
    for (const key of keys(mask)) {
      assert(exists(this.shape, key), unrecognizedKeyMsg(key))

      if (mask[key as keyof typeof mask]) {
        shape[key] = exactOptional(this.shape[key]!)
      }
    }
  } else {
    for (const key of keys(this.shape)) {
      const schema = this.shape[key]
      if (!schema) continue
      shape[key] = exactOptional(schema)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return /* @__PURE__ */ _object(shape as any, this[_catchall] as any)
}

function required<
  Self extends ZoudObject,
  NewShape extends ObjectShape = { -readonly [k in keyof Self['shape']]: ZoudNonOptional<Self['shape'][k]> },
>(this: Self, mask?: null | undefined): ZoudObject<NewShape, Self[typeof _config]>
function required<
  Self extends ZoudObject,
  M extends Mask<Self['shape']>,
  NewShape extends ObjectShape = {
    -readonly [k in keyof Self['shape']]: M[k] extends true ? ZoudNonOptional<Self['shape'][k]> : Self['shape'][k]
  },
>(this: Self, mask: M & Record<Exclude<keyof M, keyof Self['shape']>, never>): ZoudObject<NewShape, Self[typeof _config]>
function required(this: ZoudObject, mask?: Mask | null | undefined): ZoudObject {
  const shape: ObjectShapeLoose = {}

  if (mask) {
    for (const key of keys(mask)) {
      assert(exists(this.shape, key), unrecognizedKeyMsg(key))

      if (mask[key as keyof typeof mask]) {
        shape[key] = nonoptional(this.shape[key]!)
      }
    }
  } else {
    for (const key of keys(this.shape)) {
      const schema = this.shape[key]
      if (!schema) continue
      shape[key] = nonoptional(schema)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return /* @__PURE__ */ _object(shape as any, this[_catchall] as any)
}

let prototype: ReturnType<typeof getObjectProto>

function getObjectProto() {
  return partialPrototypeOf<ZoudObject>()(ZoudCoreProto)({
    [_config]: null as unknown as ZoudObjectConfig,
    [_crossClonesState]: {},

    [_check](ctx, failFast, depth) {
      assertIs<ZoudObject>(this)

      const { value } = ctx
      if (!isPlainObject(value)) {
        return ctx.addIssue(createIssue('OBJECT_INVALID', { input: value }))
      }

      const { shape } = this
      const newValue = failFast ? null : ({} as TUnknownObject)

      for (const key in shape) {
        const schema = shape[key]!
        const isPresent = exists(value, key)

        if (!isPresent && getterGet(schema[_optinExact], schema)) {
          continue
        }

        const val = isPresent ? value[key] : UNDEFINED
        const res = schema[_parse](val, failFast, depth + 1)

        if (res.success) {
          if (newValue && res.value !== UNDEFINED) {
            newValue[key] = res.value
          }
        } else {
          prefixIssuesPath([key], ...res.issues)
          ctx.addIssue(...res.issues)
          if (failFast) return
        }
      }

      const catchall = this[_catchall]
      let unrecognizedKeys: PropertyKey[] | null = null

      // extra keys
      for (const key in value) {
        if (exists(shape, key)) continue

        if (!catchall) {
          // strip, do nothing
        } else if (catchall.name === 'never') {
          unrecognizedKeys ??= []
          push(unrecognizedKeys, key)
          if (failFast) return ctx.addIssue(createIssue('OBJECT_INVALID_UNRECOGNIZED_KEYS', { input: value, keys: unrecognizedKeys }))
        } else {
          const res = catchall[_parse](value[key], failFast, depth + 1)
          if (res.success) {
            newValue && (newValue[key] = res.value)
          } else {
            ctx.addIssue(...prefixIssuesPath([key], ...res.issues))
            if (failFast) return
          }
        }
      }

      if (unrecognizedKeys && length(unrecognizedKeys)) {
        ctx.addIssue(createIssue('OBJECT_INVALID_UNRECOGNIZED_KEYS', { input: value, keys: unrecognizedKeys }))
        if (failFast) return
      }

      if (ctx.success && newValue) {
        ctx.value = newValue
      }

      return ctx
    },

    [_propValues]() {
      assertIs<ZoudObject>(this)

      if (!('propValues' in this[_crossClonesState])) {
        this[_crossClonesState].propValues = null

        let propValues: SchemaPropValues = {}
        for (const key in this.shape) {
          const fieldSchema = this.shape[key]!
          const values = getterGet(fieldSchema[_values], fieldSchema)

          if (values) {
            propValues ??= {}

            const len = length(values)
            propValues[key] = allocArray(len)

            for (let idx = 0; idx < len; idx++) {
              propValues[key][idx] = values[idx]
            }

            if (getterGet(fieldSchema[_optin], fieldSchema)) {
              // An omittable slot reads back as undefined at a discriminator lookup, so it has to claim undefined: two options that can both omit the key are not discriminable on it.
              push(propValues[key], UNDEFINED)
            }

            propValues[key] = uniq(propValues[key])
          }
        }

        if (objectHasKeys(propValues)) {
          this[_crossClonesState].propValues = propValues
        }
      }

      return this[_crossClonesState].propValues ?? null
    },

    catchall(arg) {
      assert(isZoudType(arg), invalidZoudTypeMsg(objectName, 'catchall'))

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return /* @__PURE__ */ _object(this.shape, arg as any)
    },

    strip() {
      return /* @__PURE__ */ _object(this.shape, null as unknown as ConfigStrip)
    },

    loose() {
      return /* @__PURE__ */ _object(this.shape, unknown() as unknown as ConfigLoose)
    },

    passthrough() {
      return this.loose()
    },

    strict() {
      return /* @__PURE__ */ _object(this.shape, never() as unknown as ConfigLoose)
    },

    partial,

    exactPartial,

    required,

    keyof() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return _enum(filter(keys(this.shape), isString)) as any
    },

    extend(shape) {
      assert(isPlainObject(shape), 'Invalid input to extend: expected a plain object')

      if (this[_hasChecks]()) {
        for (const key in shape) {
          assert(!exists(this.shape, key), 'Cannot overwrite keys on object schemas containing refinements.')
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return /* @__PURE__ */ _object({ ...this.shape, ...shape } as any, this[_catchall] as any)
    },

    // safeExtend_typeLevel(shape) {
    //   assert(isPlainObject(shape), 'Invalid input to safeExtend_typeLevel: expected a plain object')

    //   return _object({ ...this.shape, ...shape } as any, this[_catchall])
    // },

    pick(mask) {
      assert(!this[_hasChecks](), refinementsExistsMsg('pick'))

      const shape: Writeable<ObjectShape> = {}

      for (const key of keys(mask)) {
        assert(exists(this.shape, key), unrecognizedKeyMsg(key))

        if (mask[key]) {
          shape[key] = this.shape[key]
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return /* @__PURE__ */ _object(shape as any, this[_catchall] as any)
    },

    omit(mask) {
      assert(!this[_hasChecks](), refinementsExistsMsg('omit'))

      const shape: ObjectShape = { ...this.shape }

      for (const key of keys(mask)) {
        assert(exists(shape, key), unrecognizedKeyMsg(key))

        if (mask[key]) {
          delete shape[key]
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return /* @__PURE__ */ _object(shape as any, this[_catchall] as any)
    },
  })
}

export const _object = objectFactory

function objectFactory<const A extends ObjectShapeLoose, const E extends ZoudObjectConfig>(shape: A, catchall: E | null): ZoudObject<A, E>
/* @__NO_SIDE_EFFECTS__ */
function objectFactory(shape: ObjectShapeLoose, catchall: ZoudObjectConfig | null): ZoudObject {
  for (const key in shape) {
    assert(isZoudType(shape[key]), invalidZoudTypeMsg(objectName, key))
  }

  prototype ??= /* @__PURE__ */ getObjectProto()

  return setPrototypeOf<ZoudObject>()(prototype)({
    name: objectName,
    shape,
    [_catchall]: catchall as ZoudObject[typeof _catchall],
  })
}

export function object<const A extends ObjectShapeLoose = Partial<Record<never, ZoudCore>>>(
  shape?: A,
): ZoudObject<Writeable<A>, ConfigStrip>
/* @__NO_SIDE_EFFECTS__ */
export function object(shape?: ObjectShapeLoose): ZoudObject {
  return /* @__PURE__ */ _object(shape ?? {}, null as unknown as ConfigStrip)
}

export function looseObject<const A extends ObjectShapeLoose>(shape: A): ZoudObject<Writeable<A>, ConfigLoose>
/* @__NO_SIDE_EFFECTS__ */
export function looseObject(shape: ObjectShapeLoose): ZoudObject {
  return /* @__PURE__ */ _object(shape, unknown() as unknown as ConfigLoose)
}

export function strictObject<const A extends ObjectShapeLoose>(shape: A): ZoudObject<Writeable<A>, ConfigStrict>
/* @__NO_SIDE_EFFECTS__ */
export function strictObject(shape: ObjectShapeLoose): ZoudObject {
  return /* @__PURE__ */ _object(shape, never() as unknown as ConfigStrict)
}

function unrecognizedKeyMsg(key: PropertyKey): string {
  return `Unrecognized key: "${toString(key)}"`
}

function refinementsExistsMsg(methodName: string): string {
  return `.${methodName}() cannot be used on object schemas containing refinements`
}
