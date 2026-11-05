import type { Assign, Pretty, TUnknownObject } from '@ucode-ts/types'
import { assertIs, isPlainObject, isString, setPrototypeOf, toString } from 'ucode-loudash'
import { type ZoudNonOptional, nonoptional } from '../core/nonoptional.uc.ts'
import { type ZoudOptional, optional } from '../core/optional.uc.ts'
import { UNDEFINED } from '../core/utils/consts.uc.ts'
import { ensureSchema } from '../core/utils/isSchema.uc.ts'
import { createIssue, prefixIssuesPath } from '../core/utils/issue.uc.ts'
import { _check, _hasChecks, _optional, _parse, _type } from '../core/utils/symbols.uc.ts'
import { type Infer, type Schema, type SchemaBase, SchemaBaseProto, type SchemaProto } from '../core/validator.uc.ts'
import { type ZoudEnum, enumFactory } from '../enum.uc.ts'

export const objectName = 'object'
export const _catchall: unique symbol = Symbol('catchall')

declare module 'zoud.uc' {
  interface ZoudValidators {
    [objectName]: ZoudObject
  }
  interface ZoudIssueData {
    OBJECT_INVALID: null
    OBJECT_INVALID_MISSING_KEY: null
    OBJECT_INVALID_REDUDANT_KEY: null
  }
}

export type ObjectArg = Record<PropertyKey, Schema>
export type ObjectArgCatchAll = 'strip' | 'strict' | 'loose' | Schema

// prettier-ignore
export type InferObject<T extends ObjectArg, E extends ObjectArgCatchAll> = Pretty<
  & { -readonly [K in keyof T as undefined extends Infer<T[K]> ? never : K]: Infer<T[K]> }
  & { -readonly [K in keyof T as undefined extends Infer<T[K]> ? K : never]?: Infer<T[K]> }
  & ExtraObject<E>
>

// prettier-ignore
type ExtraObject<M extends ObjectArgCatchAll> =
  M extends 'strip' | 'strict'
    ? unknown
    : Record<
        PropertyKey,
        M extends 'loose'
          ? unknown
          : M extends Schema ? Infer<M> : never
      >

// prettier-ignore
export interface ZoudObject<S extends ObjectArg = ObjectArg, E extends ObjectArgCatchAll = ObjectArgCatchAll> extends SchemaBase<InferObject<S, E>> {
  name: typeof objectName,
  shape: S
  [_catchall]: E

  catchall<Self extends ZoudObject, const A extends Schema>(this: Self, validator: A): ZoudObject<Self['shape'], A>

  partial<
    Self extends ZoudObject,
    const Mask extends Partial<Record<keyof Self['shape'], boolean>> = Record<keyof Self['shape'], true>,
    Keys extends keyof Mask = keyof { [K in keyof Mask as Mask[K] extends true ? K : never]: true },
    Shape extends ObjectArg = {
      [K in keyof Self['shape']]: K extends Keys ? ZoudOptional<Self['shape'][K]> : Self['shape'][K]
    }
  >(this: Self, mask?: Mask & Record<Exclude<Keys, keyof Self['shape']>, never>): ZoudObject<Shape, Self[typeof _catchall]>

  required<
    Self extends ZoudObject,
    const Mask extends Partial<Record<keyof Self['shape'], boolean>> = Record<keyof Self['shape'], true>,
    Keys extends keyof Mask = keyof { [K in keyof Mask as Mask[K] extends true ? K : never]: true },
    Shape extends ObjectArg = {
      [K in keyof Self['shape']]: K extends Keys ? ZoudNonOptional<Self['shape'][K]> : Self['shape'][K]
    }
  >(this: Self, mask?: Mask & Record<Exclude<Keys, keyof Self['shape']>, never>): ZoudObject<Shape, Self[typeof _catchall]>

  keyof<Self extends ZoudObject>(this: Self): ZoudEnum<(keyof Self['shape'] extends string ? keyof Self['shape'] : never)[]>

  extend<
    Self extends ZoudObject,
    const E extends ObjectArg,
    Shape extends ObjectArg = Assign<Self['shape'], E>,
  >(this: Self, shape: E): ZoudObject<Shape, Self[typeof _catchall]>

  // todo
  safeExtend_typeLevel<
    Self extends ZoudObject,
    const E extends ObjectArg,
    Shape extends ObjectArg = Pretty<
      & Omit<Self['shape'], keyof E>
      & Omit<E, keyof Self['shape']>
      & { [K in keyof (E | Self['shape'])]: Infer<E[K]> extends Infer<Self['shape'][K]> ? E[K] : never }
    >
  >(this: Self, shape: E & { [K in keyof Shape as [Shape[K]] extends [never] ? K : never]: never }): ZoudObject<Shape, Self[typeof _catchall]>

  pick<
    Self extends ZoudObject,
    const Mask extends Partial<Record<keyof Self['shape'], boolean>>,
    Keys extends keyof Mask = keyof { [K in keyof Mask as Mask[K] extends true ? K : never]: true },
    Shape extends ObjectArg = Pick<Self['shape'], Keys>,
  >(this: Self, mask: Mask & Record<Exclude<Keys, keyof Self['shape']>, never>): ZoudObject<Shape, Self[typeof _catchall]>

  omit<
    Self extends ZoudObject,
    const Mask extends Partial<Record<keyof Self['shape'], boolean>>,
    Keys extends keyof Mask = keyof { [K in keyof Mask as Mask[K] extends true ? K : never]: true },
    Shape extends ObjectArg = Omit<Self['shape'], Keys>
  >(this: Self, mask: Mask & Record<Exclude<Keys, keyof Self['shape']>, never>): ZoudObject<Shape, Self[typeof _catchall]>
}

let prototype: SchemaProto<ZoudObject>

export function objectFactory<const A extends ObjectArg, const E extends ObjectArgCatchAll>(shape: A, extra: E): ZoudObject<A, E>
export function objectFactory(shape: ObjectArg, extra: ObjectArgCatchAll): ZoudObject {
  prototype ??= setPrototypeOf<SchemaProto<ZoudObject>>()(SchemaBaseProto)({
    [_type]: null as unknown as {},

    [_check](ctx, failFast, depth) {
      assertIs<ZoudObject>(this)
      const { value } = ctx

      if (!isPlainObject(value)) {
        return ctx.addIssue(createIssue('OBJECT_INVALID', { input: value }))
      }

      const { shape } = this
      const newValue = failFast ? null : ({} as TUnknownObject)

      for (const key in shape) {
        const schema = ensureSchema(shape[key], objectName, 'shape', key)
        if (!schema) continue

        const val = exists(value, key) ? value[key] : UNDEFINED
        const res = schema[_parse](val, failFast, depth + 1)
        if (res.success) {
          newValue && (newValue[key] = res.value)
        } else {
          prefixIssuesPath([key], ...res.issues)
          ctx.addIssue(...res.issues)
          if (failFast) return
        }
      }

      const catchall = this[_catchall]
      // extra keys
      for (const key in value) {
        if (exists(shape, key)) continue

        switch (catchall) {
          case 'strip':
            // do nothing
            break

          case 'loose':
            newValue && (newValue[key] = value[key])
            break

          case 'strict': {
            ctx.addIssue(createIssue('OBJECT_INVALID_REDUDANT_KEY', { input: value, path: [key] }))
            if (failFast) return ctx
            break
          }

          default: {
            const res = ensureSchema(catchall, objectName, 'catchall')[_parse](value[key], failFast, depth + 1)
            if (res.success) {
              newValue && (newValue[key] = res.value)
            } else {
              prefixIssuesPath([key], ...res.issues)
              ctx.addIssue(...res.issues)
              if (failFast) return
            }
          }
        }
      }

      if (ctx.success && newValue) {
        ctx.value = newValue
      }

      return ctx
    },

    catchall(arg) {
      return objectFactory(this.shape, arg)
    },

    partial(mask) {
      assert(!this[_hasChecks], refinementsExistsMsg('partial'))

      const shape: ObjectArg = {}

      if (mask) {
        for (const key of keys(mask)) {
          assert(exists(this.shape, key), unrecognizedKeyMsg(key))

          if (mask[key]) {
            shape[key] = optional(this.shape[key])
          }
        }
      } else {
        for (const key of keys(this.shape)) {
          const schema = this.shape[key]
          if (!schema) continue
          shape[key] = optional(schema)
        }
      }

      return objectFactory(shape as any, this[_catchall])
    },

    required(mask) {
      const shape: ObjectArg = {}

      if (mask) {
        for (const key of keys(mask)) {
          assert(exists(this.shape, key), unrecognizedKeyMsg(key))

          if (mask[key]) {
            shape[key] = nonoptional(this.shape[key])
          }
        }
      } else {
        for (const key of keys(this.shape)) {
          const schema = this.shape[key]
          if (!schema) continue
          shape[key] = nonoptional(schema)
        }
      }

      return objectFactory(shape as any, this[_catchall])
    },

    keyof() {
      return enumFactory(filter(keys(this.shape), isString) as any)
    },

    extend(shape) {
      assert(isPlainObject(shape), 'Invalid input to extend: expected a plain object')

      if (this[_hasChecks]) {
        for (const key in shape) {
          assert(!exists(this.shape, key), 'Cannot overwrite keys on object schemas containing refinements.')
        }
      }

      return objectFactory({ ...this.shape, ...shape } as any, this[_catchall])
    },

    safeExtend_typeLevel(shape) {
      assert(isPlainObject(shape), 'Invalid input to safeExtend_typeLevel: expected a plain object')

      return objectFactory({ ...this.shape, ...shape } as any, this[_catchall])
    },

    pick(mask) {
      assert(!this[_hasChecks], refinementsExistsMsg('pick'))

      const shape: ObjectArg = {}

      for (const key of keys(mask)) {
        assert(exists(this.shape, key), unrecognizedKeyMsg(key))

        if (mask[key]) {
          shape[key] = this.shape[key]
        }
      }

      return objectFactory(shape as any, this[_catchall])
    },

    omit(mask) {
      assert(!this[_hasChecks], refinementsExistsMsg('omit'))

      const shape: ObjectArg = { ...this.shape }

      for (const key of keys(mask)) {
        assert(exists(shape, key), unrecognizedKeyMsg(key))

        if (mask[key]) {
          delete shape[key]
        }
      }

      return objectFactory(shape as any, this[_catchall])
    },
  })

  return setPrototypeOf<ZoudObject>()(prototype)({
    name: objectName,
    shape,
    [_catchall]: extra,
  })
}

export function object<const A extends ObjectArg>(shape: A): ZoudObject<A, 'strip'> {
  return objectFactory(shape, 'strip')
}

export function looseObject<const A extends ObjectArg>(shape: A): ZoudObject<A, 'loose'> {
  return objectFactory(shape, 'loose')
}

export function strictObject<const A extends ObjectArg>(shape: A): ZoudObject<A, 'strict'> {
  return objectFactory(shape, 'strict')
}

function unrecognizedKeyMsg(key: PropertyKey): string {
  return `Unrecognized key: "${toString(key)}"`
}

function refinementsExistsMsg(methodName: string): string {
  return `.${methodName}() cannot be used on object schemas containing refinements`
}
