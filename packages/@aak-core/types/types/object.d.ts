/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { IsArray, IsTuple } from './array'
import type { LiteralUnion, TPrimitive } from './base'
import type { IsFunction } from './function'
import type { IsNever, IsUnknown } from './is'
import type {
  FilterImplicitKeys,
  HasOptionalKeys,
  HasRequiredKeys,
  KeyofUnion,
  NonNeverKeys,
  OptionalKeys,
  RequiredKeys,
} from './object-keys'
import type { Expects, IsEqual, IsExtends } from './tests'

type A = { a: string; b: string; c: number }
type B = { b: string; c: string; d: string }

// prettier-ignore
export type PickUnion<T extends object, K extends KeyofUnion<T>> =
  T extends infer O
    ? { [U in keyof O as U extends K ? U : never]: O[U] }
    : never

// prettier-ignore
export type OmitUnion<T extends object, K extends any> =
  T extends infer O
    ? { [U in keyof O as U extends K ? never : U ]: O[U] }
    : never

// prettier-ignore
export type OmitUnionStrict<T extends object, K extends KeyofUnion<T>> =
  T extends infer O
    ? { [U in keyof O as U extends K ? never : U ]: O[U] }
    : never

// prettier-ignore
type PickOmitUnionTest = Expects<
  // Pick
  IsEqual<Pick<A | B, 'b'>,{ b: string }>,
  IsEqual<PickUnion<A | B, 'b'>, { b: string } | { b: string }>,
  IsEqual<Pick<A | B, 'c'>, { c: string | number }>,
  IsEqual<PickUnion<A | B, 'c'>, { c: number; } | { c: string; }>,
  IsEqual<Pick<{ a: string } | { b: string }, never>, {}>,
  IsEqual<PickUnion<{ a: string } | { b: string }, 'b'>, {} | { b: string }>,
  // Omit
  IsEqual<Omit<A | B, 'b'>, { c: string | number }>,
  IsEqual<OmitUnion<A | B, 'b'>, { a: string; c: number } | { c: string; d: string }>,
  IsEqual<OmitUnion<A | B, 'a' | 'b' | 'c'>, {} | { d: string; }>
>

// prettier-ignore
export type Prettify<T> =
  T extends any
    ? IsRealObject<T> extends true
      ? { [K in keyof T]: T[K] } & {}
    : T
  : never

// prettier-ignore
export type PrettifyDeep<T> =
  T extends any
    ? IsRealObject<T> extends true
      ? { [K in keyof T]: PrettifyDeep<T[K]> } & {}
    : T
  : never

export type Pretty<T> = T extends object ? { [K in keyof T]: T[K] } : T

export type PrettyDeep<T> = T extends object ? { [K in keyof T]: PrettyDeep<T[K]> } : T

// prettier-ignore
export type NonEmptyObject<T> = T & {
  [K in keyof T]-?: {
    [P in K]-?: T[P]
  }
}[keyof T]

// todo
type NonEmptyObjectTest = Expects<true>

export type TObject<V = unknown, K extends keyof any = PropertyKey> = Record<K, V>

// export type TUnknownObject = Partial<Record<PropertyKey, unknown>>
export type TUnknownObject = {
  [k in PropertyKey]?: unknown
}

export type TStrictEmptyObject = Record<PropertyKey, never>

export type TNeverObject = Record<never, never>

// prettier-ignore
export type IsUnknownObject<T extends object> =
  keyof T extends PropertyKey
    ? PropertyKey extends keyof T
      ? IsUnknown<T[keyof T]> extends true
        ? true
        : false
      : false
    : false

type IsUnknownObjectTest = Expects<
  IsEqual<IsUnknownObject<TUnknownObject>, true>,
  IsEqual<IsUnknownObject<{ [k: PropertyKey]: unknown }>, true>,
  IsEqual<IsUnknownObject<{}>, false>,
  IsEqual<IsUnknownObject<{ [k: PropertyKey]: string }>, false>,
  IsEqual<IsUnknownObject<{ [k: string]: unknown }>, false>,
  IsEqual<IsUnknownObject<TStrictEmptyObject>, false>,
  IsEqual<IsUnknownObject<TUnknownObject | TStrictEmptyObject>, true>,
  IsEqual<IsUnknownObject<TUnknownObject | { asd: boolean }>, false>
>

// prettier-ignore
export type ToUnknownObject<T extends object> =
  T extends any
    ? keyof T extends infer K
      ? IsNever<K> extends true
        ? TStrictEmptyObject
        : Record<KeyofUnion<T>, unknown>
      : never
    : never

type ToUnknownObjectTest = Expects<
  IsEqual<ToUnknownObject<{}>, TStrictEmptyObject>,
  IsEqual<ToUnknownObject<{ asd: number } | { zxc: boolean }>, { asd: unknown } | { zxc: unknown }>,
  IsEqual<ToUnknownObject<TStrictEmptyObject>, TUnknownObject>
>

// prettier-ignore
export type IsObjectBrandedPrimitive<T extends object> =
  T extends TPrimitive
    ? true
    : false

type IsObjectBrandedPrimitiveTest = Expects<
  IsEqual<IsObjectBrandedPrimitive<{}>, false>,
  IsEqual<IsObjectBrandedPrimitive<{} & string>, true>,
  IsEqual<IsObjectBrandedPrimitive<{} & number>, true>
>

// prettier-ignore
export type IsRealObject<T> =
  T extends object
    ? IsObjectBrandedPrimitive<T> extends true ? false
      : IsArray<T> extends true ? false
      : IsFunction<T> extends true ? false
      // : IsObjectHasUniqueSymbols<T> extends true ? false
      // : T extends Boolean ? false
      : true
    : false

interface IEmptyObjectMock {}

type IsRealObjectTests = Expects<
  IsEqual<IsRealObject<TUnknownObject>, true>,
  IsEqual<IsRealObject<TStrictEmptyObject>, true>,
  IsEqual<IsRealObject<{}>, true>,
  IsEqual<IsRealObject<IEmptyObjectMock>, true>,
  IsEqual<IsRealObject<{ asd: number }>, true>,
  IsEqual<IsRealObject<{ asd?: number }>, true>,
  IsEqual<IsRealObject<{ [k: PropertyKey]: unknown }>, true>,
  IsEqual<IsRealObject<Partial<{ [k: PropertyKey]: unknown }>>, true>,
  IsEqual<IsRealObject<{ [k: string]: number }>, true>,
  IsEqual<IsRealObject<Partial<{ [k: string]: number }>>, true>,
  // IsEqual<IsRealObject<Function>, false>,
  IsEqual<IsRealObject<() => void>, false>,
  IsEqual<IsRealObject<(arg: boolean) => void>, false>,
  // IsEqual<IsRealObject<Promise<any>>, false>,
  // IsEqual<IsRealObject<Boolean>, false>,
  IsEqual<IsRealObject<unknown[]>, false>,
  // IsEqual<IsRealObject<RegExp>, false>,
  IsEqual<IsRealObject<string & {}>, false>
>

// prettier-ignore
export type IsStrictEmptyObject<T> =
  T extends object
    ? IsRealObject<T> extends true
      ? HasOptionalKeys<T> extends true
        ? false
        : HasRequiredKeys<T> extends true
          ? false
          : IsNever<NonNeverKeys<T>> extends true
            ? IsNever<keyof FilterImplicitKeys<T>> extends true
              ? true
              : false
            : false
      : false
    : never

type IsStrictEmptyObjectTests = Expects<
  IsEqual<IsStrictEmptyObject<TStrictEmptyObject>, true>,
  IsEqual<IsStrictEmptyObject<{}>, true>,
  IsEqual<IsStrictEmptyObject<IEmptyObjectMock>, true>,
  IsEqual<IsStrictEmptyObject<TUnknownObject>, false>,
  IsEqual<IsStrictEmptyObject<{ asd: never }>, false>,
  IsEqual<IsStrictEmptyObject<{ asd: number }>, false>,
  IsEqual<IsStrictEmptyObject<{ asd?: number }>, false>,
  IsEqual<IsStrictEmptyObject<{ [k: PropertyKey]: unknown }>, false>,
  IsEqual<IsStrictEmptyObject<Partial<{ [k: PropertyKey]: unknown }>>, false>,
  IsEqual<IsStrictEmptyObject<{ [k: string]: number }>, false>,
  IsEqual<IsStrictEmptyObject<Partial<{ [k: string]: number }>>, false>,
  IsEqual<IsStrictEmptyObject<Function>, false>,
  IsEqual<IsStrictEmptyObject<() => void>, false>,
  IsEqual<IsStrictEmptyObject<(arg: boolean) => void>, false>,
  IsEqual<IsStrictEmptyObject<Boolean>, false>,
  IsEqual<IsStrictEmptyObject<Array<any>>, false>,
  IsEqual<IsStrictEmptyObject<RegExp>, false>
>

type ObjectsTest = Expects<
  IsExtends<{}, TUnknownObject, true>,
  // IsExtends<object, TUnknownObject, false>,
  IsExtends<TUnknownObject, {}, true>,
  IsExtends<TUnknownObject, object, true>,
  // IsExtends<IEmptyObjectMock, TUnknownObject, false>, // !
  IsExtends<TUnknownObject, IEmptyObjectMock, true>,
  IsExtends<{}, TStrictEmptyObject, true>,
  IsExtends<TStrictEmptyObject, {}, true>,
  IsExtends<IEmptyObjectMock, TStrictEmptyObject, false>, // !
  IsExtends<TStrictEmptyObject, IEmptyObjectMock, true>,
  IsExtends<TStrictEmptyObject, TUnknownObject, true>,
  IsEqual<IsExtends<TUnknownObject, TStrictEmptyObject>, false> // !
>

export type Assign<A, B> = Pretty<_Assign<A, B>>
// prettier-ignore
type _Assign<A, B> =
  A extends any
    ? [B] extends [never] ? A
    : B extends readonly never[] ? A
    : B extends readonly [infer Head, ...infer Tail] ? _Assign<_Assign<A, Head>, Tail>
    : IsRealObject<A|B> extends true
      // fast path when there is no keys overlap
      ? [keyof A & keyof B] extends [never]
        ? A & B
        : Omit<A, keyof B> & B
    : B
  : never

// prettier-ignore
type AssignTest = Expects<
  IsEqual<Assign<string, number>, number>,
  IsEqual<Assign<{ asd: string }, number>, number>,
  IsEqual<Assign<string, { asd: string }>, { asd: string }>,
  IsEqual<
    Assign<
      { qwe: number; asd: boolean; zxc: number[] },
      { asd: string; zxc: string[]; qaz: unknown }
    >,
    {
      qwe: number;
      asd: string;
      zxc: string[];
      qaz: unknown;
    }
  >,
  IsEqual<
    Assign<
      { asd: number } | { zxc: string },
      { asd: string } | { zxc: number }
    >,
    | { asd: string; }
    | { asd: number; zxc: number; }
    | { zxc: string; asd: string; }
    | { zxc: number; }
  >,
  IsEqual<
    Assign<
      { asd: number },
      [{ asd: string }, { zxc: number }]
    >,
    { asd: string; zxc: number; }
  >,
  IsEqual<
    Assign<
      { asd: number },
      [{ asd: string }, { zxc: number }, number]
    >,
    number
  >,
  IsEqual<
    Assign<{ asd: number }, []>,
    { asd: number }
  >,
  IsEqual<
    Assign<{ asd: number }, number[]>,
    number[]
  >,
  IsEqual<
    Assign<{ asd: number }, never>,
    { asd: number }
  >
>

export type AssignDeep<A, B> = Pretty<_AssignDeep<A, B>>
// prettier-ignore
type _AssignDeep<A, B> =
  A extends any
    ? [B] extends [never] ? A
    : B extends readonly never[] ? A
    : B extends readonly [infer Head, ...infer Tail] ? _AssignDeep<_AssignDeep<A, Head>, Tail>
    : IsRealObject<A|B> extends true
      ?
        & Omit<A, keyof B>
        & Omit<B, keyof A>
        & {[K in keyof (A|B)]: AssignDeep<A[K], B[K]> }
      : B
  : never

// prettier-ignore
type AssignDeepTest = Expects<
  IsEqual<AssignDeep<string, number>, number>,
  IsEqual<AssignDeep<{ asd: string }, number>, number>,
  IsEqual<AssignDeep<string, { asd: string }>, { asd: string }>,
  IsEqual<
    Prettify<
      AssignDeep<{ qwe: number; asd: boolean; zxc: number[] }, { asd: string; zxc: string[]; qaz: unknown }>
    >,
    { qwe: number; asd: string; zxc: string[]; qaz: unknown }
  >,
  IsEqual<
    AssignDeep<
      {
        qwe: number
        asd: boolean
        zxc: {
          qwe: string[]
          asd: string
          qaz: boolean
        }
      },
      {
        asd: string
        zxc: {
          qwe: number[]
          asd: unknown
          zxc: boolean
        }
      }
    >,
    {
      qwe: number
      asd: string
      zxc: {
        qwe: number[]
        asd: unknown
        zxc: boolean
        qaz: boolean
      }
    }
  >,
  IsEqual<
    AssignDeep<
      { asd: { asd: number } } | { zxc: { zxc: string } },
      { asd: { asd: string } } | { zxc: { zxc: number } }
    >,
    | { asd: { asd: string } }
    | { asd: { asd: number }, zxc: { zxc: number } }
    | { zxc: { zxc: string }, asd: { asd: string } }
    | { zxc: { zxc: number } }
  >,
  IsEqual<
    AssignDeep<{ asd: { asd: number } }, []>,
    { asd: { asd: number } }
  >,
  IsEqual<
    AssignDeep<{ asd: { asd: number } }, never>,
    { asd: { asd: number } }
  >
>

export type Defaults<A, B> = Pretty<_Defaults<A, B>>
// prettier-ignore
type _Defaults<A, B> =
  A extends any
    ? [B] extends [never] ? A
    : B extends readonly never[] ? A
    : B extends readonly [infer Head, ...infer Tail] ? _Defaults<_Defaults<A, Head>, Tail>
    : IsRealObject<A|B> extends true
      ? Omit<B, keyof A> & A
      : A
  : never

// prettier-ignore
type DefaultsTest = Expects<
  IsEqual<Defaults<string, number>, string>,
  IsEqual<Defaults<{ asd: string }, number>, { asd: string }>,
  IsEqual<Defaults<string, { asd: string }>, string>,
  IsEqual<
    Defaults<
      { qwe: boolean },
      [
        { qwe: string; asd: unknown; },
        { qwe: number; asd: string[]; zxc: string[] }
      ]
    >,
    { qwe: boolean; asd: unknown; zxc: string[] }
  >,
  IsEqual<
    Defaults<{ qwe: boolean }, []>,
    { qwe: boolean }
  >,
  IsEqual<
    Defaults<{ qwe: boolean }, never>,
    { qwe: boolean }
  >
>

export type DefaultsDeep<A, B> = Pretty<_DefaultsDeep<A, B>>
// prettier-ignore
type _DefaultsDeep<A, B> =
  A extends any
    ? [B] extends [never] ? A
    : B extends readonly never[] ? A
    : B extends readonly [infer Head, ...infer Tail] ? _DefaultsDeep<_DefaultsDeep<A, Head>, Tail>
    : IsRealObject<A|B> extends true
      ?
        & Omit<A, keyof B>
        & Omit<B, keyof A>
        & {[key in keyof (A|B)]: DefaultsDeep<A[key], B[key]> }
      : A
  : never

// prettier-ignore
type DefaultsDeepTest = Expects<
  IsEqual<DefaultsDeep<string, number>, string>,
  IsEqual<DefaultsDeep<{ asd: string }, number>, { asd: string }>,
  IsEqual<DefaultsDeep<string, { asd: string }>, string>,
  IsEqual<
    PrettifyDeep<
      DefaultsDeep<{ qwe: number; asd: boolean; zxc: number[] }, { asd: string; zxc: string[]; qaz: unknown }>
    >,
    { qwe: number; asd: boolean; zxc: number[]; qaz: unknown }
  >,
  IsEqual<
    PrettifyDeep<
      DefaultsDeep<
        {
          qwe: number
          asd: boolean
          zxc: {
            qwe: string[]
            asd: string
          }
        },
        {
          asd: string
          zxc: {
            qwe: number[]
            asd: unknown
            zxc: boolean
          }
        }
      >
    >,
    {
      qwe: number
      asd: boolean
      zxc: {
        qwe: string[]
        asd: string
        zxc: boolean
      }
    }
  >
>

// prettier-ignore
export type PartialDeep<T> =
  T extends TUnknownObject
    ? { [K in keyof T]?: PartialDeep<T[K]> }
    : T

// prettier-ignore
type PartialDeepTest = Expects<
  IsEqual<
    PartialDeep<{
      asd: number
      qwe: { zxc: [{ qaz: boolean }] }
      fn: (arg: boolean) => boolean
    }>,
    {
      asd?: number
      qwe?: { zxc?: [{ qaz: boolean }] }
      fn?: ((arg: boolean) => boolean)
    }
  >,
  IsExtends<PartialDeep<Record<string, number>>, TUnknownObject>,
  IsExtends<TUnknownObject, PartialDeep<Record<string, number>>, false>,
  IsExtends<PartialDeep<Record<string, number>>, TStrictEmptyObject, false>,
  IsExtends<TStrictEmptyObject, PartialDeep<Record<string, number>>>
>

// prettier-ignore
export type RequiredDeep<T> =
  T extends TUnknownObject
    ? { [K in keyof T]-?: Exclude<RequiredDeep<T[K]>, /* null | */ undefined> }
    : T

// prettier-ignore
type RequiredDeepTest = Expects<
  IsEqual<
    RequiredDeep<{
      asd?: null | undefined | number
      qwe?: null | { zxc?: null | [{ qaz: boolean }] }
      fn?: null | ((arg: boolean) => boolean)
    }>,
    {
      asd: null | number
      qwe: null | { zxc: [{ qaz: boolean }] | null }
      fn: null | ((arg: boolean) => boolean)
    }
  >,
  IsExtends<RequiredDeep<Record<string, number>>, TUnknownObject>,
  IsExtends<TUnknownObject, RequiredDeep<Record<string, number>>, false>,
  IsExtends<RequiredDeep<Record<string, number>>, TStrictEmptyObject, false>,
  IsExtends<TStrictEmptyObject, RequiredDeep<Record<string, number>>>
>

// prettier-ignore
export type RequiredProp<O extends object, Key extends KeyofUnion<O>> =
  O extends any
    ? _RequiredProp<O, Extract<Key, keyof O>>
    : never
// prettier-ignore
type _RequiredProp<Obj extends object, Key extends keyof Obj> =
  & { [K in RequiredKeys<Obj> | Key]-?: Obj[K] }
  & { [K in Exclude<OptionalKeys<Obj>, Key>]?: Obj[K] }

// prettier-ignore
type RequiredPropTest = Expects<
  IsEqual<
    Pretty<
      RequiredProp<{ a?: unknown; b: unknown }, 'a'>
    >,
    { a: unknown; b: unknown }
  >,
  IsEqual<
    Pretty<
      RequiredProp<{ a?: unknown; b: unknown } | { b?: unknown; c?: unknown }, 'b' | 'c'>
    >,
    { a?: unknown; b: unknown } | { b: unknown; c: unknown }
  >
>

// prettier-ignore
type _OptionalProp<Obj extends object, Key extends keyof Obj> =
  & { [K in Exclude<RequiredKeys<Obj>, Key>]: Obj[K] }
  & { [K in OptionalKeys<Obj> | Key]?: Obj[K] }

// prettier-ignore
export type OptionalProp<Obj extends object, Key extends KeyofUnion<Obj>> =
  Obj extends any
    ? _OptionalProp<Obj, Extract<Key, keyof Obj>>
    : never

// prettier-ignore
type OptionalPropTest = Expects<
  IsEqual<
    Pretty<
      OptionalProp<{ a?: unknown; b: unknown }, 'b'>
    >,
    { a?: unknown; b?: unknown }
  >,
  IsEqual<
    Pretty<
      OptionalProp<{ a?: unknown; b: unknown } | { b?: unknown; c: unknown }, 'b' | 'c'>
    >,
    { a?: unknown; b?: unknown } | { b?: unknown; c?: unknown }
  >,
  IsEqual<
    Pretty<
      OptionalProp<{ a?: number; b: string } | { a: string; b?: number }, 'a'>
    >,
    { a?: number; b: string } | { a?: string; b?: number }
  >
>

export type RequiredAtLeastOneProperty<Obj extends object> = Obj extends any ? _RequiredAtLeastOneProperty<Obj> : never
// prettier-ignore
export type _RequiredAtLeastOneProperty<Obj extends object, K extends keyof Obj = keyof Obj> =
  K extends any
    // ? Pretty<Required<Pick<Obj, K>> & Partial<Omit<Obj, K>>>
    ? Pretty<
        & {[k in K]-?: Obj[k] }
        & {[k in Exclude<keyof Obj, K>]?: Obj[k] }
      >
    : never

// prettier-ignore
type RequiredAtLeastOnePropertyTest = Expects<
  IsEqual<
    RequiredAtLeastOneProperty<{
      one?: string
      two?: number
    }>,
    | {
        one: string
        two?: number
      }
    | {
        two: number
        one?: string
      }
  >,
  IsEqual<
    RequiredAtLeastOneProperty<{
      one: string
      two: number
      three: boolean
    }>,
    | {
        one: string
        two?: number
        three?: boolean
      }
    | {
        two: number
        one?: string
        three?: boolean
      }
    | {
        three: boolean
        one?: string
        two?: number
      }
  >,
  IsEqual<
    RequiredAtLeastOneProperty<
      | {
          one?: string
          two?: number
        }
      | {
          three?: string
          four?: number
        }
    >,
    | {
        one: string
        two?: number
      }
    | {
        two: number
        one?: string
      }
    | {
        three: string
        four?: number
      }
    | {
        three?: string
        four: number
      }
  >
>

/* Values: */

// prettier-ignore
export type ObjectValues<T extends TUnknownObject> =
  T extends any
    ? T[keyof T]
    : never

// prettier-ignore
type ObjectValuesTest = Expects<
  IsEqual<
    ObjectValues<{ num: 1; bool: boolean; str: string; null: null }>,
    1 | boolean | string | null
  >,
  IsEqual<ObjectValues<{ a: string } | { b: number }>, string | number>
>

// `const` is optional in simple `.ts` (non-declaration, `.d.ts`) files
declare const enum EnumMock {
  zero,
  two = 2,
  asd = 'asd',
  six = 6,
}

// prettier-ignore
type EnumMockTest = Expects<
  IsEqual<IsExtends<typeof EnumMock, object>, true>,
  IsEqual<IsExtends<EnumMock, object>, false>
>

/**
 * @link https://github.com/microsoft/TypeScript/issues/30611#issuecomment-479481978
 */
type Enum = string | number

// prettier-ignore
type EnumTest = Expects<
  IsEqual<IsExtends<typeof EnumMock, Enum>, false>,
  IsEqual<IsExtends<EnumMock, Enum>, true>
>

type EnumTypeOf<T extends string | number = string | number> = {
  [id: string]: T | string
  [nu: number]: string
}

// prettier-ignore
type EnumTypeofTest = Expects<
  IsEqual<IsExtends<typeof EnumMock, EnumTypeOf>, true>,
  IsEqual<IsExtends<EnumMock, EnumTypeOf>, false>
>

type EnumValue<V> = V extends `${infer N extends number}` ? N : V

// prettier-ignore
type EnumValueTest = Expects<
  IsEqual<EnumValue<1>, 1>,
  IsEqual<EnumValue<'1'>, 1>,
  IsEqual<EnumValue<'str'>, 'str'>
>

// prettier-ignore
export type EnumValues<E extends Enum> =
  `${E}` extends infer V
    ? EnumValue<V>
    : never

type EnumValuesTest = Expects<IsEqual<EnumValues<EnumMock>, 0 | 2 | 'asd' | 6>>

// prettier-ignore
export type Enum2Object<T extends EnumTypeOf> = {
  [Key in keyof T as Key extends string ? Key : never]:
    T[Key] extends string | number
      ? `${T[Key]}` extends infer Val
        ? EnumValue<Val>
        : never
      : never
}

type Enum2ObjectTest = Expects<
  IsEqual<
    typeof EnumMock,
    {
      readonly [x: number]: string
      readonly zero: EnumMock.zero
      readonly two: EnumMock.two
      readonly asd: EnumMock.asd
      readonly six: EnumMock.six
    }
  >,
  IsEqual<
    Enum2Object<typeof EnumMock>,
    {
      readonly zero: 0
      readonly two: 2
      readonly asd: 'asd'
      readonly six: 6
    }
  >
>

export type Enum2Object_Enum<T extends Enum> = {
  [Key in keyof T as Key extends string ? `${Key}` : never]: T[Key] extends string | number ?
    `${T[Key]}` extends infer Val ?
      EnumValue<Val>
    : never
  : never
}

// prettier-ignore
export type ValueOf<T extends TUnknownObject | Enum | EnumTypeOf> =
  T extends Enum
    ? EnumValues<T>
    : T extends EnumTypeOf
      ? Enum2Object<T> extends infer EnumObj
        ? EnumObj[keyof EnumObj]
        : never
      : T extends object
        ? ObjectValues<T>
        : T

type ValueOfTest = Expects<
  IsEqual<ValueOf<{ num: 1; bool: boolean; str: string; null: null }>, 1 | boolean | string | null>,
  IsEqual<ValueOf<EnumMock>, 0 | 2 | 'asd' | 6>,
  IsEqual<ValueOf<typeof EnumMock>, 0 | 2 | 'asd' | 6>
>

export type TObjectEntry = readonly [key: PropertyKey, val: unknown]
export type TObjectEntries = ReadonlyArray<TObjectEntry>

// prettier-ignore
export type ObjectEntries<T extends object> =
  T extends any
    ? Array<
        {
          [Key in keyof T]-?: [key: Key, val: T[Key]]
        }[keyof T]
      >
    : never

type ObjectEntriesTest = Expects<
  IsEqual<
    ObjectEntries<{ a: unknown; b?: boolean } | { b: number; c: string; d: unknown }>,
    Array<['a', unknown] | ['b', boolean | undefined]> | Array<['b', number] | ['c', string] | ['d', unknown]>
  >
>

// prettier-ignore
export type ObjectFromEntries<Entries extends TObjectEntries> =
  Entries extends any
    ? Entries extends readonly (infer Entry extends TObjectEntry)[]
      ? {
          [K in Entry[0]]:
            Entry extends readonly [infer _ extends K, infer V]
              ? V
              : never
        }
      : never
    : never

type ObjectFromEntriesTest = Expects<
  IsEqual<
    ObjectFromEntries<Array<['a', unknown] | ['b', boolean]> | ReadonlyArray<['b', number] | ['c', string] | ['d', unknown]>>,
    { a: unknown; b: boolean } | { b: number; c: string; d: unknown }
  >,
  IsEqual<
    ObjectFromEntries<(readonly [string, (args?: readonly string[]) => boolean | void | null | undefined])[]>,
    { [x: string]: (args?: readonly string[] | undefined) => boolean | void | null | undefined }
  >
>

type TEntriesDataMock = {
  key1: string
  key2: boolean
  key3: {
    qwe: 123
  }
  key4: number[]
}

type EntriesTest = Expects<IsEqual<TEntriesDataMock, ObjectFromEntries<ObjectEntries<TEntriesDataMock>>>>

// prettier-ignore
export type ObjectsUnion2ObjectValuesUnion<T extends TUnknownObject> = {
  [K in KeyofUnion<T>]: T extends any
    ? K extends keyof T
      ? T[K]
      : never
    : never
}

// prettier-ignore
type ObjectUnionWithValuesUnionTest = Expects<
  IsEqual<ObjectsUnion2ObjectValuesUnion<{ a: string; b: number }>, { a: string; b: number }>,
  IsEqual<
    ObjectsUnion2ObjectValuesUnion<
      { a: string; b?: number; c: boolean } | { b: string; c: unknown; d?: number }
    >,
    { a: string; b: string | number | undefined; c: unknown; d: number | undefined }
  >
>

// // todo
// // prettier-ignore
// export type ObjectValueByEntryKey<T extends object, K extends keyof T, Entries = ObjectEntries<T>> =
//   Entries extends [infer E]
//     ? E extends [infer _ extends K, infer V]
//       ? V
//       : never
//     : never

// // todo
// type ObjectValueByEntryKeyTest = Expects<true>

// prettier-ignore
export type FilterObject<O extends object, ValueExtends> =
  O extends any
    ? { [K in keyof O as ValueExtends extends O[K] ? K : never]: O[K] }
    : never

// prettier-ignore
type FilterObjectTest = Expects<
  IsEqual<
    FilterObject<{ a: string; b: number } | { c: number; d: boolean }, number>,
    { b: number } | { c: number }
  >,
  IsEqual<
    FilterObject<{ b: number | null } | { c?: number | boolean }, number>,
    { b: number | null } | { c?: number | boolean }
  >
>

// export type IsNullableProp<T extends object, K extends keyof T> = K extends NullableKeys<T> ? true : false
// prettier-ignore
export type IsNullableProp<T extends object, K extends keyof T> =
  undefined extends T[K]
    ? true
    : null extends T[K]
      ? true
      : Pick<T, K> extends Required<Pick<T, K>>
        ? false
        : true

type TFnMock = (arg: boolean) => boolean

type TMockObj = {
  readonly prop1?: string
  prop12: LiteralUnion<'123' | '321'> | null
  prop2: undefined
  prop3: null
  prop4: string
  prop5?: string | null
  prop6: string | undefined
  prop7?: string | null | undefined
  prop8: {
    prop81?: number
  }
  fn: TFnMock
  fn2?: TFnMock
  fn3(): void
  arr: ReadonlyArray<{
    propOpt?: string
    propUndef: string | undefined
    propNull: string | null
    prop: string
  }>
  tuple: [{ readonly propOpt?: string }]
}

interface IMockObj {
  readonly prop1?: string
  prop12?: LiteralUnion<'123' | '321'>
  prop2: undefined
  prop3: null
  prop4: string
  prop5?: string | null
  prop6: string | undefined
  prop7?: string | null | undefined
  prop8: {
    prop81?: number
  }
  fn: TFnMock
  fn2?: TFnMock
  fn3(): void
  arr: Array<{
    propOpt?: string
    propUndef: string | undefined
    propNull: string | null
    prop: string
  }>
}

type IsNullablePropTest = Expects<
  IsEqual<IsNullableProp<TMockObj, 'prop1'>, true>,
  IsEqual<IsNullableProp<IMockObj, 'prop1'>, true>,
  IsEqual<IsNullableProp<TMockObj, 'prop2'>, true>,
  IsEqual<IsNullableProp<IMockObj, 'prop2'>, true>,
  IsEqual<IsNullableProp<TMockObj, 'prop3'>, true>,
  IsEqual<IsNullableProp<IMockObj, 'prop3'>, true>,
  IsEqual<IsNullableProp<TMockObj, 'prop4'>, false>,
  IsEqual<IsNullableProp<IMockObj, 'prop4'>, false>,
  IsEqual<IsNullableProp<TMockObj, 'prop5'>, true>,
  IsEqual<IsNullableProp<IMockObj, 'prop5'>, true>,
  IsEqual<IsNullableProp<TMockObj, 'prop6'>, true>,
  IsEqual<IsNullableProp<IMockObj, 'prop6'>, true>,
  IsEqual<IsNullableProp<TMockObj, 'prop7'>, true>,
  IsEqual<IsNullableProp<IMockObj, 'prop7'>, true>,
  IsEqual<IsNullableProp<TMockObj, 'fn'>, false>,
  IsEqual<IsNullableProp<IMockObj, 'fn'>, false>,
  IsEqual<IsNullableProp<TMockObj, 'fn2'>, true>,
  IsEqual<IsNullableProp<IMockObj, 'fn2'>, true>,
  IsEqual<IsNullableProp<TMockObj, 'fn3'>, false>,
  IsEqual<IsNullableProp<IMockObj, 'fn3'>, false>
>

// prettier-ignore
export type PartialNullable<T> =
  T extends object
    ? IsRealObject<T> extends true
      ? Pretty<(
          & { [K in keyof T as IsNullableProp<T, K> extends true ? never : K]-?: T[K] }
          & { [K in keyof T as IsNullableProp<T, K> extends true ? K : never]?: Exclude<T[K], null | undefined> | null | undefined }
        )>
      : T
    : T

// prettier-ignore
export type PartialNullableDeep<T> =
  T extends object
    ? IsRealObject<T> extends true
      ? Pretty<(
          & { [K in keyof T as IsNullableProp<T, K> extends true ? never : K]-?: PartialNullableDeep<T[K]> }
          & { [K in keyof T as IsNullableProp<T, K> extends true ? K : never]?: PartialNullableDeep<Exclude<T[K], null | undefined>> | null | undefined }
        )>
      : T
    : T

// prettier-ignore
export type PartialNullableDeepest<T> =
  T extends object
    ? IsRealObject<T> extends true
      ? Pretty<(
          & { [K in keyof T as IsNullableProp<T, K> extends true ? never : K]-?: PartialNullableDeepest<T[K]> }
          & { [K in keyof T as IsNullableProp<T, K> extends true ? K : never]?: PartialNullableDeepest<Exclude<T[K], null | undefined>> | null | undefined }
        )>
      : T extends ReadonlyArray<unknown>
        ? { [K in keyof T]: PartialNullableDeepest<T[K]> }
        : T
    : T

// prettier-ignore
type PartialNullableTest = Expects<
  IsEqual<
    PartialNullable<boolean | number | TMockObj | IMockObj>,
    | boolean
    | number
    | {
        readonly prop1?: string | null
        prop12?: LiteralUnion<'123' | '321'> | null
        prop2?: null
        prop3?: null
        prop4: string
        prop5?: string | null
        prop6?: string | null
        prop7?: string | null
        prop8: {
          prop81?: number
        }
        fn: TFnMock
        fn2?: TFnMock | null
        fn3(): void
        arr: ReadonlyArray<{
          propOpt?: string
          propUndef: string | undefined
          propNull: string | null
          prop: string
        }>
        tuple: [{ readonly propOpt?: string }]
      }
    | {
        readonly prop1?: string | null
        prop12?: LiteralUnion<'123' | '321'> | null
        prop2?: null
        prop3?: null
        prop4: string
        prop5?: string | null
        prop6?: string | null
        prop7?: string | null
        prop8: {
          prop81?: number
        }
        fn: TFnMock
        fn2?: TFnMock | null
        fn3(): void
        arr: Array<{
          propOpt?: string
          propUndef: string | undefined
          propNull: string | null
          prop: string
        }>
      }
  >,
  IsEqual<
    PartialNullableDeep<boolean | number | TMockObj | IMockObj>,
    | boolean
    | number
    | {
        readonly prop1?: string | null
        prop12?: LiteralUnion<'123' | '321'> | null
        prop2?: null
        prop3?: null
        prop4: string
        prop5?: string | null
        prop6?: string | null
        prop7?: string | null
        prop8: {
          prop81?: number | null
        }
        fn: TFnMock
        fn2?: TFnMock | null
        fn3(): void
        arr: ReadonlyArray<{
          propOpt?: string
          propUndef: string | undefined
          propNull: string | null
          prop: string
        }>
        tuple: [{ readonly propOpt?: string }]
      }
    | {
        readonly prop1?: string | null
        prop12?: LiteralUnion<'123' | '321'> | null
        prop2?: null
        prop3?: null
        prop4: string
        prop5?: string | null
        prop6?: string | null
        prop7?: string | null
        prop8: {
          prop81?: number | null
        }
        fn: TFnMock
        fn2?: TFnMock | null
        fn3(): void
        arr: Array<{
          propOpt?: string
          propUndef: string | undefined
          propNull: string | null
          prop: string
        }>
      }
  >,
  IsEqual<
    PartialNullableDeepest<boolean | number | TMockObj | IMockObj>,
    | boolean
    | number
    | {
        readonly prop1?: string | null
        prop12?: LiteralUnion<'123' | '321'> | null
        prop2?: null
        prop3?: null
        prop4: string
        prop5?: string | null
        prop6?: string | null
        prop7?: string | null
        prop8: {
          prop81?: number | null
        }
        fn: TFnMock
        fn2?: TFnMock | null
        fn3(): void
        arr: ReadonlyArray<{
          propOpt?: string | null
          propUndef?: string | null
          propNull?: string | null
          prop: string
        }>
        tuple: [{ readonly propOpt?: string | null }]
      }
    | {
        readonly prop1?: string | null
        prop12?: LiteralUnion<'123' | '321'> | null
        prop2?: null
        prop3?: null
        prop4: string
        prop5?: string | null
        prop6?: string | null
        prop7?: string | null
        prop8: {
          prop81?: number | null
        }
        fn: TFnMock
        fn2?: TFnMock | null
        fn3(): void
        arr: Array<{
          propOpt?: string | null
          propUndef?: string | null
          propNull?: string | null
          prop: string
        }>
      }
  >
>

export type ObjectMethods<O extends object> = {
  [K in keyof O as O[K] extends (...args: any[]) => any ? K : never]: O[K]
}
