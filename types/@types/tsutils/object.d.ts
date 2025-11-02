import type { NonNeverKeys, HasOptionalKeys, HasRequiredKeys, FilterImplicitKeys } from './object-keys'
import type { IsNever } from './is-never'
import type { IsUnknown } from './is-unknown'
import type { Expects, IsEqual, IsNotEqual, IsExtends } from './tests'

export type Prettify<T> = {
  [K in keyof T]: T[K]
} & {}

export type TObject<V = unknown, K extends keyof any = PropertyKey> = Record<K, V>

export type TUnknownObject = Record<PropertyKey, unknown> // | TEmptyObject

export type TStrictEmptyObject = Record<PropertyKey, never>

// prettier-ignore
export type IsUnknownObject<T extends object> =
  // T extends object
  //   ?
    IsEqual<keyof T, PropertyKey> extends true
      ? IsUnknown<T[keyof T]> extends true
          ? true
          : false
      : false
// : false

type IsUnknownObjectTest = Expects<
  IsEqual<IsUnknownObject<TUnknownObject>, true>,
  IsEqual<IsUnknownObject<{ [k: PropertyKey]: unknown }>, true>,
  IsEqual<IsUnknownObject<{}>, false>,
  IsEqual<IsUnknownObject<{ [k: PropertyKey]: string }>, false>,
  IsEqual<IsUnknownObject<{ [k: string]: unknown }>, false>,
  IsEqual<IsUnknownObject<{ [k: string]: unknown }>, false>,
  IsEqual<IsUnknownObject<TStrictEmptyObject>, false>,
  IsEqual<IsUnknownObject<TUnknownObject | TStrictEmptyObject>, true>,
  IsEqual<IsUnknownObject<TUnknownObject | { asd: boolean }>, false>
>

// `true` for types and `false` for interfaces
// export type TIsAnyObject<T> = T extends Record<PropertyKey, unknown> ? true : false

// `true` for both types and interfaces
// prettier-ignore
export type IsPlainObject<T extends object> =
  // T extends object
  //   ?
    T extends Function | Array<any> | RegExp | Map | Set
      ? false
      : true
// : false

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
  IsEqual<IsPlainObject<RegExp>, false>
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

// prettier-ignore
export type PartialDeep<T> =
  T extends object
    ? IsPlainObject<T> extends true
      ? {
        [K in keyof T]?: PartialDeep<T[K]>
      }
      : T
    : T

type PartialDeepTest = Expects<
  IsEqual<
    PartialDeep<{ asd: number; qwe: { zxc: [{ qaz: boolean }] }; fn: (arg: boolean) => boolean }>,
    { asd?: number; qwe?: { zxc?: [{ qaz: boolean }] }; fn?: (arg: boolean) => boolean }
  >,
  IsExtends<PartialDeep<Record<string, number>>, TUnknownObject>,
  IsExtends<TUnknownObject, PartialDeep<Record<string, number>>, false>,
  IsExtends<PartialDeep<Record<string, number>>, TStrictEmptyObject, false>,
  IsExtends<TStrictEmptyObject, PartialDeep<Record<string, number>>>
>

// prettier-ignore
export type RequiredAtLeastOneProperty<Obj extends TUnknownObject> =
  keyof Obj extends infer Key
    ? Key extends keyof Obj
      ? Prettify<Required<Pick<Obj, Key>> & Partial<Omit<Obj, Key>>>
      : never
    : never

type RequiredAtLeastOneOfTest = Expects<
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
  >
>

export type WholeObjectOrNothing<T extends TUnknownObject, TEmpty = {}> = TEmpty | T

type WholeObjectOrNothingTest = Expects<
  IsEqual<WholeObjectOrNothing<{}>, {}>,
  IsNotEqual<WholeObjectOrNothing<{}>, TStrictEmptyObject>,
  IsEqual<WholeObjectOrNothing<{ asd: number }, TStrictEmptyObject>, { asd: number } | TStrictEmptyObject>,
  IsEqual<WholeObjectOrNothing<{ asd: number; zxc: boolean }>, {} | { asd: number; zxc: boolean }>,
  IsEqual<WholeObjectOrNothing<{ asd: number } | { zxc: boolean }>, {} | { asd: number } | { zxc: boolean }>
>

/* Values: */

export type ObjectValues<T extends object> = T[keyof T]

// prettier-ignore
type ObjectValuesTest = Expects<
  IsEqual<
    ObjectValues<{ num: 1; bool: boolean; str: string; null: null }>,
    1 | boolean | string | null
  >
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
export type ValueOf<T extends object | Enum | EnumTypeOf> =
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
