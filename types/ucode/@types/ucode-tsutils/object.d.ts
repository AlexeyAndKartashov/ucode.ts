import type {
  KeyofUnion,
  NonNeverKeys,
  HasOptionalKeys,
  HasRequiredKeys,
  FilterImplicitKeys,
  RequiredKeys,
  OptionalKeys,
} from './object-keys'
import type { IsNever, IsUnknown, IsUnion } from './is'
import type { Expects, IsEqual, IsNotEqual, IsExtends } from './tests'
import type { TPrimitive } from './shared'

type A = { a: string; b: string; c: number }
type B = { b: string; c: string; d: string }

// prettier-ignore
type PickUnion<T extends object, K extends KeyofUnion<T>> =
  T extends infer O
    ? { [U in keyof O as U extends K ? U : never]: O[U] }
    : never

// prettier-ignore
type OmitUnion<T extends object, K extends any> =
  T extends infer O
    ? { [U in keyof O as U extends K ? never : U ]: O[U] }
    : never

// prettier-ignore
type OmitUnionStrict<T extends object, K extends KeyofUnion<T>> =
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

// export type Prettify<T> = {
//   [K in keyof T]: T[K]
// } & {}

// prettier-ignore
export type Prettify<T> =
  T extends object
    ? IsPlainObject<T> extends true
      ? {
        [K in keyof T]: T[K]
      } & {}
    : T
  : T

// prettier-ignore
export type NonEmptyObject<T> = T & {
  [K in keyof T]-?: {
    [P in K]-?: T[P]
  }
}[keyof T]

// todo
type NonEmptyObjectTest = Expects<true>

export type TObject<V = unknown, K extends keyof any = PropertyKey> = Record<K, V>

export type TUnknownObject = Record<PropertyKey, unknown> // | TEmptyObject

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

export type ToUnknownObject<T extends object> =
  T extends any ?
    keyof T extends infer K ?
      IsNever<K> extends true ?
        TStrictEmptyObject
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

// `true` for types and `false` for interfaces
// export type TIsAnyObject<T> = T extends Record<PropertyKey, unknown> ? true : false

// `true` for both types and interfaces
// prettier-ignore
export type IsPlainObject<T extends object> =
  T extends Function | ReadonlyArray<any> | RegExp
    ? false
    : IsObjectBrandedPrimitive<T> extends true ? false : true

interface IEmptyObjectMock {}

type IsPlainObjectTests = Expects<
  IsEqual<IsPlainObject<TUnknownObject>, true>,
  IsEqual<IsPlainObject<TStrictEmptyObject>, true>,
  IsEqual<IsPlainObject<{}>, true>,
  IsEqual<IsPlainObject<IEmptyObjectMock>, true>,
  IsEqual<IsPlainObject<{ asd: number }>, true>,
  IsEqual<IsPlainObject<{ asd?: number }>, true>,
  IsEqual<IsPlainObject<{ [k: PropertyKey]: unknown }>, true>,
  IsEqual<IsPlainObject<Partial<{ [k: PropertyKey]: unknown }>>, true>,
  IsEqual<IsPlainObject<{ [k: string]: number }>, true>,
  IsEqual<IsPlainObject<Partial<{ [k: string]: number }>>, true>,
  IsEqual<IsPlainObject<Function>, false>,
  IsEqual<IsPlainObject<() => void>, false>,
  IsEqual<IsPlainObject<(arg: boolean) => void>, false>,
  IsEqual<IsPlainObject<Boolean>, true>, // !
  IsEqual<IsPlainObject<Array<any>>, false>,
  IsEqual<IsPlainObject<RegExp>, false>,
  IsEqual<IsPlainObject<string & {}>, false>
>

// prettier-ignore
export type IsStrictEmptyObject<T extends object> = //T extends TStrictEmptyObject ? true : false
  T extends object
    ? HasOptionalKeys<T> extends true
      ? false
      : HasRequiredKeys<T> extends true
        ? false
        : IsNever<NonNeverKeys<T>> extends true
          ? IsNever<keyof FilterImplicitKeys<T>> extends true
            ? true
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
  IsEqual<IsPlainObject<() => void>, false>,
  IsEqual<IsPlainObject<(arg: boolean) => void>, false>,
  IsEqual<IsStrictEmptyObject<Boolean>, false>,
  IsEqual<IsStrictEmptyObject<Array<any>>, false>,
  IsEqual<IsStrictEmptyObject<RegExp>, false>
>

type ObjectsTest = Expects<
  IsExtends<{}, TUnknownObject, true>,
  IsExtends<TUnknownObject, {}, true>,
  IsExtends<IEmptyObjectMock, TUnknownObject, false>, // !
  IsExtends<TUnknownObject, IEmptyObjectMock, true>,
  IsExtends<{}, TStrictEmptyObject, true>,
  IsExtends<TStrictEmptyObject, {}, true>,
  IsExtends<IEmptyObjectMock, TStrictEmptyObject, false>, // !
  IsExtends<TStrictEmptyObject, IEmptyObjectMock, true>,
  IsExtends<TStrictEmptyObject, TUnknownObject, true>,
  IsEqual<IsExtends<TUnknownObject, TStrictEmptyObject>, false> // !
>

export type Assign<T extends object, U extends object> = Prettify<Pick<T, Exclude<keyof T, keyof U>> & U>

type AssignTest = Expects<
  IsEqual<Assign<{ qwe: number; asd: boolean }, { asd: string; zxc: unknown }>, { qwe: number; asd: string; zxc: unknown }>
>

// prettier-ignore
export type PartialDeep<T> =
  T extends object
    ? IsPlainObject<T> extends true
      ? {
        [K in keyof T]?: null | PartialDeep<T[K]>
      }
      : T
    : T

type PartialDeepTest = Expects<
  IsEqual<
    PartialDeep<{ asd: number; qwe: { zxc: [{ qaz: boolean }] }; fn: (arg: boolean) => boolean }>,
    { asd?: null | number; qwe?: null | { zxc?: null | [{ qaz: boolean }] }; fn?: null | ((arg: boolean) => boolean) }
  >,
  IsExtends<PartialDeep<Record<string, number>>, TUnknownObject>,
  IsExtends<TUnknownObject, PartialDeep<Record<string, number>>, false>,
  IsExtends<PartialDeep<Record<string, number>>, TStrictEmptyObject, false>,
  IsExtends<TStrictEmptyObject, PartialDeep<Record<string, number>>>
>

// prettier-ignore
export type RequiredDeep<T> =
  T extends object
    ? IsPlainObject<T> extends true
      ? {
        [K in keyof T]-?: Exclude<RequiredDeep<T[K]>, null | undefined>
      }
      : T
    : T

type RequiredDeepTest = Expects<
  IsEqual<
    RequiredDeep<{ asd?: null | number; qwe?: null | { zxc?: null | [{ qaz: boolean }] }; fn?: null | ((arg: boolean) => boolean) }>,
    { asd: number; qwe: { zxc: [{ qaz: boolean }] }; fn: (arg: boolean) => boolean }
  >,
  IsExtends<RequiredDeep<Record<string, number>>, TUnknownObject>,
  IsExtends<TUnknownObject, RequiredDeep<Record<string, number>>, false>,
  IsExtends<RequiredDeep<Record<string, number>>, TStrictEmptyObject, false>,
  IsExtends<TStrictEmptyObject, RequiredDeep<Record<string, number>>>
>

// prettier-ignore
type _RequiredProp<Obj extends object, Key extends keyof Obj> = Prettify<
  { [K in RequiredKeys<Obj> | Key]-?: Obj[K] }
  &
  { [K in Exclude<OptionalKeys<Obj>, Key>]?: Obj[K] }
>

// prettier-ignore
export type RequiredProp<Obj extends object, Key extends KeyofUnion<Obj>> =
  Obj extends infer O
    ? O extends object
      ? _RequiredProp<O, Extract<Key, keyof O>>
      : never
    : never

type RequiredPropTest = Expects<
  IsEqual<RequiredProp<{ a?: unknown; b: unknown }, 'a'>, { a: unknown; b: unknown }>,
  IsEqual<
    RequiredProp<{ a?: unknown; b: unknown } | { b?: unknown; c?: unknown }, 'b' | 'c'>,
    { a?: unknown; b: unknown } | { b: unknown; c: unknown }
  >
>

// prettier-ignore
type _OptionalProp<Obj extends object, Key extends keyof Obj> = Prettify<
  { [K in Exclude<RequiredKeys<Obj>, Key>]: Obj[K] }
  &
  { [K in OptionalKeys<Obj> | Key]?: Obj[K] }
>

// prettier-ignore
export type OptionalProp<Obj extends object, Key extends KeyofUnion<Obj>> =
  Obj extends infer O
    ? O extends object
      ? _OptionalProp<O, Extract<Key, keyof O>>
      : never
    : never

type OptionalPropTest = Expects<
  IsEqual<OptionalProp<{ a?: unknown; b: unknown }, 'b'>, { a?: unknown; b?: unknown }>,
  IsEqual<
    OptionalProp<{ a?: unknown; b: unknown } | { b?: unknown; c: unknown }, 'b' | 'c'>,
    { a?: unknown; b?: unknown } | { b?: unknown; c?: unknown }
  >,
  IsEqual<OptionalProp<{ a?: number; b: string } | { a: string; b?: number }, 'a'>, { a?: number; b: string } | { a?: string; b?: number }>
>

// prettier-ignore
export type RequiredAtLeastOneProperty<Obj extends TUnknownObject> =
  Obj extends any
    ? keyof Obj extends infer Key
      ? Key extends keyof Obj
        ? Prettify<Required<Pick<Obj, Key>> & Partial<Omit<Obj, Key>>>
        : never
      : never
    : never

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

export type WholeObjectOrNothing<T extends TUnknownObject, TEmpty = {}> = TEmpty | T

type WholeObjectOrNothingTest = Expects<
  IsEqual<WholeObjectOrNothing<{}>, {}>,
  IsNotEqual<WholeObjectOrNothing<{}>, TStrictEmptyObject>,
  IsEqual<WholeObjectOrNothing<{ asd?: number }, TStrictEmptyObject>, { asd?: number } | TStrictEmptyObject>,
  IsEqual<WholeObjectOrNothing<{ asd: number }, TStrictEmptyObject>, { asd: number } | TStrictEmptyObject>,
  IsEqual<WholeObjectOrNothing<{ asd: number; zxc: boolean }>, {} | { asd: number; zxc: boolean }>,
  IsEqual<WholeObjectOrNothing<{ asd: number } | { zxc: boolean }>, {} | { asd: number } | { zxc: boolean }>
>

/* Values: */

// prettier-ignore
export type ObjectValues<T extends TUnknownObject> =
  T extends infer O
    ? O[keyof O]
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

export type TObjectEntry = [key: PropertyKey, value: unknown]
export type TObjectEntries = ReadonlyArray<TObjectEntry>

// prettier-ignore
export type ObjectEntries<T extends object> =
  T extends infer O
    ? ReadonlyArray<
        keyof O extends infer Key
          ? Key extends keyof O
            ? [key: Key, value: O[Key]]
            : never
          : never
      >
    : never

type ObjectEntriesTest = Expects<
  IsEqual<
    ObjectEntries<{ a: unknown; b: boolean } | { b: number; c: string; d: unknown }>,
    ReadonlyArray<['a', unknown] | ['b', boolean]> | ReadonlyArray<['b', number] | ['c', string] | ['d', unknown]>
  >
>

// prettier-ignore
export type ObjectFromEntries<Entries extends TObjectEntries> =
  Entries extends any
    ? Entries extends readonly (infer Entry extends TObjectEntry)[]
      ? {
          [K in Entry[0]]:
            Entry extends [infer _ extends K, infer V]
              ? V
              : never
        }
      : never
    : never

type ObjectFromEntriesTest = Expects<
  IsEqual<
    ObjectFromEntries<Array<['a', unknown] | ['b', boolean]> | ReadonlyArray<['b', number] | ['c', string] | ['d', unknown]>>,
    { a: unknown; b: boolean } | { b: number; c: string; d: unknown }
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
export type ObjectsUnion2ObjectValuesUnion<T extends TUnknownObject> =
  IsUnion<T> extends true
    ? {
        [K in KeyofUnion<T>]: T extends any
          ? K extends keyof T
            ? T[K]
            : never
          : never
      }
    : T

// prettier-ignore
type ObjectUnionWithValuesUnionTest = Expects<
  IsEqual<ObjectsUnion2ObjectValuesUnion<{ a: string; b: number }>, { a: string; b: number }>,
  IsEqual<ObjectsUnion2ObjectValuesUnion<{ a: string; b: number; c: boolean } | { b: string; c: unknown; d: number }>, { a: string; b: string | number; c: unknown; d: number }>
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
export type ObjectPaths<T extends object> =
  T extends any
    ? {
        [K in Exclude<keyof T, symbol>]-?:
          T[K] extends infer Val
            ? Val extends any
              ? IsNever<Val> extends true
                ? never
                : NonNullable<Val> extends object
                  ? ObjectPaths<NonNullable<Val>> extends infer Nested extends readonly unknown[]
                    ? IsNever<Nested> extends true
                      ? never
                      : [K, ...Nested]
                    : never
                  : [K]
              : never
            : never
      }[Exclude<keyof T, symbol>]
    : never

type ObjectPathsTest = Expects<
  IsEqual<ObjectPaths<unknown[]>, [number]>,
  IsEqual<ObjectPaths<{ asd: { zxc: unknown }; qwe?: unknown }>, ['asd', 'zxc'] | ['qwe']>,
  IsEqual<ObjectPaths<{}>, never>,
  IsEqual<ObjectPaths<{} | { asd: unknown }>, ['asd']>,
  IsEqual<ObjectPaths<{ asd: unknown } | { zxc: number }>, ['asd'] | ['zxc']>,
  IsEqual<ObjectPaths<{ asd: { zxc?: { qwe: string | { zxc: unknown } } } }>, ['asd', 'zxc', 'qwe'] | ['asd', 'zxc', 'qwe', 'zxc']>,
  IsEqual<ObjectPaths<{ asd: never }>, never>,
  IsEqual<ObjectPaths<{ asd: { nested1: never; nested2: unknown } }>, ['asd', 'nested2']>,
  IsEqual<ObjectPaths<{ asd: Array<{ zxc: unknown }> }>, ['asd', number, 'zxc']>,
  IsEqual<
    ObjectPaths<{ asd: Array<{ zxc: unknown }>; zxc: { nested1: never; nested2: unknown; nested3: { nested31: unknown } }; sdf: never }>,
    ['asd', number, 'zxc'] | ['zxc', 'nested2'] | ['zxc', 'nested3', 'nested31']
  >
>
