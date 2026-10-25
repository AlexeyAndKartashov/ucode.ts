import type { Assign, Brand, IsNever, KeyofUnion, Pretty, ReadonlyUnwrap, Satisfies } from '@ucode-ts/types'
import type { ZoudValidators } from 'zoud.uc'
import { cloneDeep } from 'ucode-loudash'
// import { type ZoudArray, array } from './array.uc.ts'
import { type ZoudIntersection, intersection } from './intersection.uc.ts'
import { type Issue, createIssue } from './issue.uc.ts'
import { _check, _issues, _nullable, _optional, _type } from './symbols.uc.ts'
import type { ParseResult } from './types.uc.ts'
import { type ZoudUnion, union } from './union.uc.ts'
import { type MaybeFactory, type UnwrapFactory, unwrapFactory } from './utils.uc.ts'
import { type ZoudXor, xor } from './xor.uc.ts'

// export type Infer<V extends Validator> = V[typeof _type]
export type Infer<V> =
  V extends { [_type]: infer T } ? T
  : V extends () => { [_type]: infer T } ? T
  : never

declare module 'zoud.uc' {
  interface ZoudValidators {}
  interface ZoudIssueData {
    NONNULLABLE_INVALID: null
    NONOPTIONAL_INVALID: null
  }
}

// @ts-expect-error
type _ZoudValidatorsTest =
  // prettier-ignore
  ValidatorsSchema<ZoudValidators>
type ValidatorsSchema<T extends { [K in keyof T]: Validator }> = T

export type KnownValidator = ZoudValidators[keyof ZoudValidators]

// type VType<In = unknown, Out = In> = { in: In; out: Out }

// export type _Infer<V> =
//   V extends { [_type]: infer T extends VType } ? T
//   : V extends () => { [_type]: infer T extends VType } ? T
//   : never

// export type Infer<V> = _Infer<V>['out']
// // `Pretty` for minimize the count of errors about recursion
// export type Input<V extends Validator> = Pretty<_Infer<V>['in']>
// // `Pretty` for minimize the count of errors about recursion
// export type Output<V extends Validator> = Pretty<_Infer<V>['out']>

// prettier-ignore
export type Validator<T = unknown, V extends { name?: keyof ZoudValidators } = never, OmitMethods extends keyof ValidatorOmittableMethods = never> = Pretty<
  & {
      name: keyof ZoudValidators
      [_type]: T

      [_nullable]?: MaybeFactory<boolean>
      [_optional]?: MaybeFactory<boolean>

      [_check]<Self extends Validator>(this: Self, arg: unknown, failFast: boolean): Issue[]
      [_issues]<Self extends Validator>(this: Self, arg: unknown, failFast: boolean): Issue[]

      validate<Self extends Validator>(this: Self, arg: unknown): arg is Infer<Self>
      parse<Self extends Validator>(this: Self, arg: unknown): Infer<Self>
      safeParse<Self extends Validator>(this: Self, arg: unknown): Readonly<ParseResult<Infer<Self>>>

      clone<Self extends Validator>(this: Self): Self

      apply<Self extends Validator, Result extends Validator, Args extends unknown[] = unknown[]>(
        this: Self,
        cb: (schema: NoInfer<Self>, ...args: Args) => Result,
        ...args: NoInfer<Args>
      ): NoInfer<Result>

      and<Self extends Validator, V extends ValidatorArg>(this: Self, arg: V): Readonly<ZoudIntersection<[Self, V]>>
      or<Self extends Validator, V extends ValidatorArg>(this: Self, arg: V): Readonly<ZoudUnion<[Self, V]>>
      xor<Self extends Validator, V extends ValidatorArg>(this: Self, arg: V): Readonly<ZoudXor<[Self, V]>>
    }
  & (
    IsNever<V> extends true
      ? unknown
      : V & Omit<ValidatorOmittableMethods, OmitMethods>
    )
>

export type ValidatorArg<T extends Validator = Validator> = MaybeFactory<T>
export type UnwrapValidatorArg<V extends ValidatorArg> = ReadonlyUnwrap<UnwrapFactory<V>>
//   V extends Validator ? V
//   : V extends (() => infer VRet extends Validator) ? VRet
//   : never
// >

// prettier-ignore
type ValidatorOmittableMethods = {
  nullish<Self extends Validator>(this: Self): Omit<
    Assign<Self, {
      [_type]: Infer<Self> | null | undefined
      [_nullable]: true
      [_optional]: true
    }>,
    'nullish' | 'nullable' | 'optional'
  >

  nullable<Self extends Validator>(this: Self): Omit<
    Assign<Self, {
      [_type]: Infer<Self> | null
      [_nullable]: true
    }>,
    'nullable'
  >

  optional<Self extends Validator>(this: Self): Omit<
    Assign<Self, {
      [_type]: Infer<Self> | undefined
      [_optional]: true
    }>,
    'optional'
  >

  nonnullish<Self extends Validator>(this: Self): Omit<
    Assign<Self, {
      [_type]: Exclude<Infer<Self>, null | undefined>
      [_nullable]: false
      [_optional]: false
    }>,
    'nonnullish' | 'nonnullable' | 'nonoptional'
  >

  nonnullable<Self extends Validator>(this: Self): Omit<
    Assign<Self, {
      [_type]: Exclude<Infer<Self>, null>
      [_nullable]: false
    }>,
    'nonnullable'
  >

  nonoptional<Self extends Validator>(this: Self): Omit<
    Assign<Self, {
      [_type]: Exclude<Infer<Self>, undefined>
      [_optional]: false
    }>,
    'nonoptional'
  >

  brand<Self extends Validator, B extends string>(this: Self): Omit<
    Assign<Self, {
      [_type]: Brand<Infer<Self>, B>
    }>,
    'brand'
  >

  // array<Self extends Validator>(this: Self): Readonly<ZoudArray<Self>>
}

export type ValidatorNullableOptionalMethods = Satisfies<
  'nullish' | 'nullable' | 'optional' | 'nonnullish' | 'nonnullable' | 'nonoptional',
  keyof ValidatorOmittableMethods
>

export type ValidatorImpl<V extends Validator, K extends keyof V = never> = Omit<V, KeyofUnion<typeof ValidatorProto> | K>

export const ValidatorProto: Omit<Validator, typeof _type | typeof _issues | 'name'> & ValidatorOmittableMethods = {
  [_check](arg, failFast) {
    const issues: Issue[] = []

    if (arg === null) {
      if (!unwrapFactory(this[_nullable])) {
        push(issues, createIssue('NONNULLABLE_INVALID'))
      }

      return issues
    }

    push(issues, ...this[_issues](arg, failFast))

    return issues
  },

  validate(arg): arg is Infer<typeof self> {
    const self = this
    return !length(this[_check](arg, true))
  },

  safeParse(arg) {
    const issues = this[_check](arg, false)

    if (length(issues)) {
      return {
        success: false,
        issues,
      }
    }

    const self = this

    return {
      success: true,
      data: arg as Infer<typeof self>,
    }
  },

  parse(arg) {
    const res = this.safeParse(arg)

    if (!res.success) die(res)
    return res.data
  },

  clone() {
    return cloneDeep(this)
  },

  apply(cb, ...args) {
    return cb(this, ...args)
  },

  and(arg) {
    return intersection([this, arg])
  },

  or(arg) {
    return union([this, arg])
  },

  xor(arg) {
    return xor([this, arg])
  },

  // @ts-expect-error
  nullish() {
    return {
      ...this,
      [_nullable]: true,
      [_optional]: true,
    }
  },

  // @ts-expect-error
  nullable() {
    return {
      ...this,
      [_nullable]: true,
    }
  },

  // @ts-expect-error
  optional() {
    return {
      ...this,
      [_optional]: true,
    }
  },

  // @ts-expect-error
  nonnullish() {
    return {
      ...this,
      [_nullable]: false,
      [_optional]: false,
    }
  },

  // @ts-expect-error
  nonnullable() {
    return {
      ...this,
      [_nullable]: false,
    }
  },

  // @ts-expect-error
  nonoptional() {
    return {
      ...this,
      [_optional]: false,
    }
  },

  // @ts-expect-error
  brand() {
    return this.clone()
  },

  // array() {
  //   return array(this)
  // },
}
