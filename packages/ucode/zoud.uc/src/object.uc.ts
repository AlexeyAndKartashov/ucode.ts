import type { Assign, PartialDeep, Pretty } from '@ucode-ts/types'
import { assertType, entries, includes, isPlainObject, isString } from 'ucode-loudash'
import { type Issue, concatIssuePaths, createIssue } from './core/issue.uc.ts'
import { type ZoudNonOptional, nonoptional } from './core/nonoptional.uc.ts'
import { type ZoudOptional, optional } from './core/optional.uc.ts'
import { _check, _extra, _issues, _optional, _type } from './core/symbols.uc.ts'
import { unwrapFactory } from './core/utils.uc.ts'
import {
  type Infer,
  type KnownValidator,
  type Validator,
  type ValidatorArg,
  type ValidatorImpl,
  ValidatorProto,
} from './core/validator.uc.ts'
import { type ZoudEnum, enumFactory } from './enum.uc.ts'

export const objectName = 'object'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [objectName]: ZoudObject
  }
  interface ZoudIssueData {
    OBJECT_INVALID: null
    OBJECT_INVALID_MISSING_KEY: {
      key: PropertyKey
    }
    OBJECT_INVALID_REDUDANT_KEY: null
  }
}

const ObjectProto: ValidatorImpl<ZoudObject> = {
  name: objectName,
  [_type]: null as unknown as {},
  shape: null as unknown as ObjectArg,
  [_extra]: null as unknown as 'strip',

  [_issues](obj, failFast) {
    assertType<ZoudObject>(this)

    if (!isPlainObject(obj)) {
      return [createIssue('OBJECT_INVALID')]
    }

    const issues: Issue[] = []

    const shapeKeys = keys(this.shape)
    for (const key of shapeKeys) {
      const val = this.shape[key]
      if (!val) continue

      const v = unwrapFactory(val)

      if (!exists(obj, key)) {
        if (!unwrapFactory(v[_optional])) {
          push(issues, createIssue('OBJECT_INVALID_MISSING_KEY', { key }))
          if (failFast) return issues
        }
      } else {
        const value = obj[key]
        const valueIssues = v[_check](value, failFast)

        for (const valueIssue of valueIssues) {
          valueIssue.path = concatIssuePaths([key], valueIssue.path)
          push(issues, valueIssue)
          if (failFast) return issues
        }
      }
    }

    const extraMode = this[_extra]
    // extra keys
    for (const key of keys(obj)) {
      if (exists(this.shape, key)) continue

      switch (extraMode) {
        case 'strip':
          // todo:
          // delete obj[key]
          // continue
          break

        case 'loose':
          break

        case 'strict': {
          push(issues, createIssue('OBJECT_INVALID_REDUDANT_KEY', { path: [key] }))
          if (failFast) return issues
          break
        }

        default: {
          const v = unwrapFactory(extraMode)
          const value = obj[key]
          const valueIssues = v[_check](value, failFast)

          for (const valueIssue of valueIssues) {
            valueIssue.path = concatIssuePaths([key], valueIssue.path)
            push(issues, valueIssue)
            if (failFast) return issues
          }
        }
      }
    }

    return issues
  },

  catchall(arg) {
    return {
      ...this,
      [_extra]: arg,
    } as any
  },

  partial() {
    assertType<ZoudObject>(this)
    const partialShape: ObjectArg = {}

    for (const key of keys(this.shape)) {
      const val = this.shape[key]
      if (!val) continue
      partialShape[key] = optional(val)
    }

    return {
      ...this,
      shape: partialShape,
    } as any
  },

  partialDeep() {
    assertType<ZoudObject>(this)
    const partialShape: ObjectArg = {}

    for (const key of keys(this.shape)) {
      const val = this.shape[key]
      if (!val) continue

      partialShape[key] = () => {
        const v = unwrapFactory(val) as KnownValidator
        return optional(v.name === objectName ? v.partialDeep() : v)
      }
    }

    return {
      ...this,
      shape: partialShape,
    } as any
  },

  required() {
    assertType<ZoudObject>(this)
    const requiredShape: ObjectArg = {}

    for (const key of keys(this.shape)) {
      if (!this.shape[key]) continue
      requiredShape[key] = nonoptional(this.shape[key])
    }

    return {
      ...this,
      shape: requiredShape,
    } as any
  },

  keyof() {
    assertType<ZoudObject>(this)
    return enumFactory(filter(keys(this.shape), isString)) as any
  },

  extend(arg) {
    assertType<ZoudObject>(this)

    return {
      ...this,
      shape: { ...this.shape, ...arg },
    } as any
  },

  safeExtend(arg) {
    assertType<ZoudObject>(this)

    return {
      ...this,
      shape: { ...this.shape, ...arg },
    } as any
  },

  pick(arg) {
    assertType<ZoudObject>(this)
    assertType<Record<string, boolean>>(arg)

    const newShape: ObjectArg = {}
    for (const [key, picked] of entries(arg)) {
      if (!picked) continue
      const val = this.shape[key]
      if (!val) continue
      newShape[key] = val
    }

    return {
      ...this,
      shape: newShape,
    } as any
  },

  omit(arg) {
    assertType<ZoudObject>(this)
    assertType<Record<string, boolean>>(arg)

    const omitKeys: string[] = []
    for (const key of keys(arg)) {
      const omitted = arg[key]
      if (!omitted) continue
      push(omitKeys, key)
    }

    const newShape: ObjectArg = {}
    for (const key of keys(this.shape)) {
      if (includes(omitKeys, key)) continue
      const val = this.shape[key]
      if (!val) continue

      newShape[key] = val
    }

    return {
      ...this,
      shape: newShape,
    } as any
  },
}

export function object<const A extends ObjectArg, const R extends ValidatorArg>(shape: A): Readonly<ZoudObject<A, 'strip'>>
export function object(shape: ObjectArg): ZoudObject {
  return {
    ...ValidatorProto,
    ...ObjectProto,
    [_extra]: 'strip',
    shape,
  }
}

export function looseObject<const A extends ObjectArg, const R extends ValidatorArg>(shape: A): Readonly<ZoudObject<A, 'loose'>>
export function looseObject(shape: ObjectArg): ZoudObject {
  return {
    ...ValidatorProto,
    ...ObjectProto,
    [_extra]: 'loose',
    shape,
  }
}

export function strictObject<const A extends ObjectArg, const R extends ValidatorArg>(shape: A): Readonly<ZoudObject<A, 'strict'>>
export function strictObject(shape: ObjectArg): ZoudObject {
  return {
    ...ValidatorProto,
    ...ObjectProto,
    [_extra]: 'strict',
    shape,
  }
}

export type ObjectArg = Record<PropertyKey, ValidatorArg>
// prettier-ignore
type InferShape<T extends ObjectArg> = Pretty<
  & { -readonly [K in keyof T as undefined extends Infer<T[K]> ? never : K]: Infer<T[K]> }
  & { -readonly [K in keyof T as undefined extends Infer<T[K]> ? K : never]?: Infer<T[K]> }
>

type ObjectType<O extends object, E extends ExtraKeysMode> = Pretty<O & ExtraObject<E>>

type ExtraKeysMode = 'strip' | 'strict' | 'loose' | ValidatorArg
// prettier-ignore
type ExtraObject<M extends ExtraKeysMode> =
  M extends 'strip' | 'strict'
    ? unknown
    : Record<
        PropertyKey,
        M extends 'loose'
          ? unknown
          : M extends ValidatorArg ? Infer<M> : never
      >

type ZoudObjectCore = Validator<object, { name: typeof objectName; shape: ObjectArg; [_extra]: ExtraKeysMode }>

export type ZoudObject<V extends ObjectArg = ObjectArg, M extends ExtraKeysMode = ExtraKeysMode> = _Object<V, M>
// prettier-ignore
type _Object<
  S extends ObjectArg,
  E extends ExtraKeysMode,
> = Validator<
  ObjectType<InferShape<S>, E>,
  {
    name: typeof objectName,
    shape: S
    [_extra]: E

    catchall<Self extends ZoudObjectCore, const A extends ValidatorArg>(this: Self, validator: A): Readonly<
      Assign<Self, {
        [_type]: ObjectType<InferShape<Self['shape']>, A>
        [_extra]: A
      }>
    >

    partialDeep<Self extends ZoudObjectCore>(this: Self): Readonly<ZoudObjectPartialDeep<Self>>

    partial<Self extends ZoudObjectCore>(this: Self): Readonly<
      Omit<
        Assign<Self, {
          [_type]: ObjectType<Partial<InferShape<Self['shape']>>, Self[typeof _extra]>
          shape: { [ K in keyof Self['shape'] ]: ZoudOptional<Self['shape'][K]> }
        }>,
        'partial'
      >
    >

    required<Self extends ZoudObjectCore>(this: Self): Readonly<
      Omit<
        Assign<Self, {
          [_type]: ObjectType<Required<InferShape<Self['shape']>>, Self[typeof _extra]>
          shape: { [ K in keyof Self['shape'] ]: ZoudNonOptional<Self['shape'][K]> }
        }>,
        'required'
      >
    >

    keyof<Self extends ZoudObjectCore>(this: Self): ZoudEnum<(keyof Self['shape'] extends string ? keyof Self['shape'] : never)[]>

    extend<
      Self extends ZoudObjectCore,
      const A extends ObjectArg,
      NewObj extends ObjectArg = Assign<Self['shape'], A>,
    >(this: Self, arg: A): Readonly<
      & Assign<Self, {
        [_type]: ObjectType<InferShape<NewObj>, Self[typeof _extra]>
        shape: NewObj
      }>
      & Pick<ZoudObject, 'partial' | 'partialDeep' | 'required'>
    >

    safeExtend<
      Self extends ZoudObjectCore,
      const A extends ObjectArg,
      NewObj extends ObjectArg = Pretty<
        & Omit<Self['shape'], keyof A>
        & Omit<A, keyof Self['shape']>
        & { [K in keyof (A | Self['shape'])]: Infer<A[K]> extends Infer<Self['shape'][K]> ? A[K] : never }
      >
    >(this: Self, arg: A & { [K in keyof NewObj as [NewObj[K]] extends [never] ? K : never]: never }): Readonly<
      & Assign<Self, {
        [_type]: ObjectType<InferShape<NewObj>, Self[typeof _extra]>
        shape: NewObj
      }>
      & Pick<ZoudObject, 'partial' | 'partialDeep' | 'required'>
    >

    pick<
      Self extends ZoudObjectCore,
      const KeysObj extends Partial<Record<keyof Self['shape'], boolean>>,
      Keys extends keyof KeysObj = keyof { [K in keyof KeysObj as KeysObj[K] extends true ? K : never]: true },
      NewObj extends ObjectArg = Pick<Self['shape'], Keys>
    >(this: Self, keysObj: KeysObj): Readonly<
      Assign<Self, {
        [_type]: ObjectType<InferShape<NewObj>, Self[typeof _extra]>
        shape: NewObj
      }>
    >

    omit<
      Self extends ZoudObjectCore,
      const KeysObj extends Partial<Record<keyof Self['shape'], boolean>>,
      Keys extends keyof KeysObj = keyof { [K in keyof KeysObj as KeysObj[K] extends true ? K : never]: true },
      NewObj extends ObjectArg = Omit<Self['shape'], Keys>
    >(this: Self, keysObj: KeysObj): Readonly<
      Assign<Self, {
        [_type]: ObjectType<InferShape<NewObj>, Self[typeof _extra]>
        shape: NewObj
      }>
    >
  }
>

// prettier-ignore
type ZoudObjectPartialDeep<V> =
  V extends ZoudObjectCore
    ? Omit<
        Assign<V, {
          [_type]: ObjectType<PartialDeep<InferShape<V['shape']>>, V[typeof _extra]>
          shape: { [ K in keyof V['shape'] ]: ZoudOptional<ZoudObjectPartialDeep<V['shape'][K]>> }
        }>,
        'partial'
      >
    : V
