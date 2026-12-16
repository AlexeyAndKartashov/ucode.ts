/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { ExtractArrayDuplicates, IsTuple } from './array'
import type { TStringified } from './base'
import type { IsNever } from './is'
import type { IsRealObject, TStrictEmptyObject, TUnknownObject } from './object'
import type { Expects, IsEqual } from './tests'
import type { ReportError } from './utils'

export type KeyofUnion<T extends object> = T extends any ? keyof T : never

type o1 = { a: string; b: string; c: number }
type o2 = { b: string; c: string; d: string }

// prettier-ignore
type KeyofUnionTest = Expects<
  // keyof
  IsEqual<keyof (o1 | o2), 'b' | 'c'>,
  IsEqual<keyof (o1 | o2), keyof o1 & keyof o2>,
  IsEqual<keyof o1 | keyof o2, 'a' | 'b' | 'c' | 'd'>,
  IsEqual<keyof o1 | keyof o2, keyof (o1 & o2)>,
  IsEqual<KeyofUnion<o1 | o2>, 'a' | 'b' | 'c' | 'd'>,
  IsEqual<KeyofUnion<o1 | o2>, keyof o1 | keyof o2>,
  IsEqual<KeyofUnion<o1 | o2>, keyof (o1 & o2)>,
  IsEqual<keyof object, never>,
  IsEqual<KeyofUnion<object>, never>
>

// prettier-ignore
export type StrictObjectKeys<O extends object, A extends ReadonlyArray<KeyofUnion<O>>> =
  IsNever<Exclude<KeyofUnion<O>, A[number]>> extends true
    ? IsNever<Exclude<A[number], KeyofUnion<O>>> extends true
      ? IsNever<ExtractArrayDuplicates<A>> extends true
        ? A
        : ReportError<`Has duplicates: ${Extract<ExtractArrayDuplicates<A>, TStringified>}`>
      : ReportError<`Extra keys found: ${Extract<Exclude<A[number], KeyofUnion<O>>, TStringified>}`>
    : ReportError<`Missing keys: ${Extract<Exclude<KeyofUnion<O>, A[number]>, TStringified>}`>

// todo type StrictObjectKeysTest =

export type SuggestKeys<T extends object> = keyof T extends never ? keyof any : KeyofUnion<T>

// prettier-ignore
export type ExplicitKeys<T> =
  T extends object
    ? keyof {
      [K in keyof T as string extends K
        ? never
        : number extends K
          ? never
          : symbol extends K
            ? never
            : K
      ]: never
    }
    : never

type ExplicitKeysTest = Expects<
  IsEqual<ExplicitKeys<{ [k: string]: unknown }>, never>,
  IsEqual<ExplicitKeys<null | { asd: 123 }>, 'asd'>,
  IsEqual<ExplicitKeys<{ asd: 123; zxc: never; [K: PropertyKey]: unknown }>, 'asd' | 'zxc'>,
  IsEqual<ExplicitKeys<{ asd: 123 } | { zxc: 321 }>, 'asd' | 'zxc'>,
  IsEqual<ExplicitKeys<() => unknown>, never>
>

export type FilterImplicitKeys<T> = T extends object ? { [K in ExplicitKeys<T>]: T[K] } : never

type FilterImplicitKeysTest = Expects<
  IsEqual<FilterImplicitKeys<{ [k: string]: unknown }>, {}>,
  IsEqual<FilterImplicitKeys<{ asd: 123; zxc: never; [K: PropertyKey]: unknown }>, { asd: 123; zxc: never }>,
  IsEqual<FilterImplicitKeys<{ asd: 123; [K: string | number]: number }>, { asd: 123 }>
>

/*
 * Never
 */

export type NonNeverKeys<O extends object> = keyof {
  [K in keyof O as IsNever<O[K]> extends true ? never : K]: never
}

type NonNeverKeysTest = Expects<
  IsEqual<NonNeverKeys<{ [k: string]: unknown }>, string | number>,
  IsEqual<NonNeverKeys<{ asd: 123; zxc: never; [K: PropertyKey]: unknown }>, 'asd' | PropertyKey>,
  IsEqual<NonNeverKeys<{ zxc: never; [K: PropertyKey]: never }>, never>
>

export type ExtraKeysAsNever<Shape extends object, Base extends object> = {
  [K in keyof Shape]: K extends keyof Base ? Shape[K] : never
}
type ExtraKeysAsNeverTest = Expects<IsEqual<ExtraKeysAsNever<{ a: string; b: number }, { a: string; c: boolean }>, { a: string; b: never }>>

/*
 * Required
 */

// prettier-ignore
export type RequiredKeys<O> =
  O extends object
    ? keyof {
        [
          K in NonNeverKeys<FilterImplicitKeys<O>> as Partial<Pick<O, K>> extends Pick<O, K>
            ? never
            : K
        ]: never
      }
    : never

type RequiredKeysTest = Expects<
  IsEqual<RequiredKeys<{ asd: boolean; zxc?: boolean }>, 'asd'>,
  IsEqual<RequiredKeys<{ asd: never }>, never>,
  IsEqual<RequiredKeys<{ asd: never; zxc?: boolean }>, never>,
  IsEqual<RequiredKeys<{ [k: string]: number }>, never>,
  IsEqual<RequiredKeys<Partial<{ [k: string]: number }>>, never>,
  IsEqual<RequiredKeys<TUnknownObject>, never>,
  IsEqual<RequiredKeys<{}>, never>,
  IsEqual<RequiredKeys<TStrictEmptyObject>, never>
>

// prettier-ignore
export type HasRequiredKeys<T extends object> =
  T extends object
    ? IsRealObject<T> extends true
      ? IsNever<keyof {
          [K in keyof T as
            IsNever<T[K]> extends true ? never
            : undefined extends T[K] ? never
            : K
          ]: T[K]
        }> extends true ? false : true
      : false
    : never
// export type HasRequiredKeys<T> =
//   T extends object
//     ? IsRealObject<T> extends true
//       ? IsNever<RequiredKeys<T>> extends true ? false : true
//       : never
//     : never

type HasRequiredKeysTest = Expects<
  IsEqual<HasRequiredKeys<{}>, false>,
  IsEqual<HasRequiredKeys<{ asd?: number }>, false>,
  IsEqual<HasRequiredKeys<{ asd?: number; qwe: boolean }>, true>,
  IsEqual<HasRequiredKeys<{ asd?: never }>, false>,
  IsEqual<HasRequiredKeys<{ asd: never }>, false>, // !
  IsEqual<HasRequiredKeys<{ [k: string]: number }>, true>,
  IsEqual<HasRequiredKeys<{ [k: string]: number | undefined }>, false>,
  IsEqual<HasRequiredKeys<Partial<{ [k: string]: number }>>, false>,
  IsEqual<HasRequiredKeys<TUnknownObject>, false>,
  IsEqual<HasRequiredKeys<TStrictEmptyObject>, false>
>

/*
 * Optional
 */

// prettier-ignore
export type OptionalKeys<O extends object> = keyof {
  [K in keyof O as IsNever<O[K]> extends true
    ? never
    : Pick<O, K> extends Required<Pick<O, K>>
      ? never
      : K
  ]: never
}

type OptionalKeysTest = Expects<
  IsEqual<OptionalKeys<{ asd?: number; qwe: boolean }>, 'asd'>,
  IsEqual<OptionalKeys<{ asd?: number }>, 'asd'>,
  IsEqual<OptionalKeys<{ asd?: never }>, 'asd'>,
  IsEqual<OptionalKeys<{ asd: boolean; zxc: undefined }>, never>,
  IsEqual<OptionalKeys<TUnknownObject>, never>,
  IsEqual<OptionalKeys<{ [k: string]: unknown }>, never>,
  IsEqual<OptionalKeys<{ [k: string]: string }>, never>,
  IsEqual<OptionalKeys<Partial<{ [k: string]: string }>>, never>,
  IsEqual<OptionalKeys<{}>, never>,
  IsEqual<OptionalKeys<TStrictEmptyObject>, never>
>

export type HasOptionalKeys<T extends object> = IsNever<OptionalKeys<T>> extends true ? false : true

type HasOptionalKeysTest = Expects<
  IsEqual<HasOptionalKeys<{ asd?: number; qwe: boolean }>, true>,
  IsEqual<HasOptionalKeys<{ asd?: number }>, true>,
  IsEqual<HasOptionalKeys<{ asd: never }>, false>,
  IsEqual<HasOptionalKeys<{ asd?: never }>, true>,
  IsEqual<HasOptionalKeys<{ asd: undefined }>, false>,
  IsEqual<HasOptionalKeys<TUnknownObject>, false>,
  IsEqual<HasOptionalKeys<{ [k: string]: unknown }>, false>,
  IsEqual<HasOptionalKeys<{ [k: string]: string }>, false>,
  IsEqual<HasOptionalKeys<Partial<{ [k: string]: string }>>, false>,
  IsEqual<HasOptionalKeys<{}>, false>,
  IsEqual<HasOptionalKeys<TStrictEmptyObject>, false>
>

// prettier-ignore
export type NullableKeys<O extends object> = keyof {
  [K in keyof O as IsNever<O[K]> extends true
    ? never
    : undefined extends O[K]
      ? K
      : null extends O[K]
        ? K
        : K extends OptionalKeys<O>
          ? K
          : never
  ]: never
}

export type HasNullableKeys<T extends object> = IsNever<NullableKeys<T>> extends true ? false : true

export type NonNullableKeys<T extends object> = Exclude<keyof T, NullableKeys<T>>

export type HasNonNullableKeys<T extends object> = IsNever<NonNullableKeys<T>> extends true ? false : true

type NullableKeysTest = Expects<
  IsEqual<NullableKeys<{ asd: boolean; zxc?: boolean }>, 'zxc'>,
  IsEqual<NullableKeys<{ asd: boolean; zxc?: never }>, 'zxc'>,
  IsEqual<NullableKeys<{ asd: boolean; zxc: undefined }>, 'zxc'>,
  IsEqual<NullableKeys<{ asd: boolean; zxc: null }>, 'zxc'>,
  IsEqual<NullableKeys<{ asd: boolean; zxc: string | null }>, 'zxc'>,
  IsEqual<NullableKeys<{ asd: boolean; zxc: string | undefined }>, 'zxc'>,
  IsEqual<NullableKeys<{ asd: boolean; zxc?: string | undefined }>, 'zxc'>,
  IsEqual<NullableKeys<TUnknownObject>, PropertyKey>,
  IsEqual<NullableKeys<{ [k: string]: unknown }>, string | number>,
  IsEqual<NullableKeys<{ [k: string]: string }>, never>,
  IsEqual<NullableKeys<{}>, never>,
  IsEqual<NullableKeys<TStrictEmptyObject>, never>
>

// // prettier-ignore
// export type IsNullableProp<T extends object, K extends keyof T> =
//   null extends T[K]
//     ? true
//     : undefined extends T[K]
//       ? true
//       : K extends OptionalKeys<T>
//         ? true
//         : false

// prettier-ignore
export type isUniqueSymbol<T> =
  T extends symbol
    ? symbol extends T
      ? false
      : true
    : false

// prettier-ignore
export type IsObjectHasUniqueSymbols<T> =
  T extends object
    ? true extends isUniqueSymbol<keyof T>
      ? true
      : false
    : false

declare const SomeSymbol: symbol
declare const SomeUniqueSymbol: unique symbol

type IsObjectHasUniqueSymbolsTest = Expects<
  IsEqual<IsObjectHasUniqueSymbols<{}>, false>,
  IsEqual<IsObjectHasUniqueSymbols<{ prop: number }>, false>,
  IsEqual<IsObjectHasUniqueSymbols<{ [SomeSymbol]: number }>, false>,
  IsEqual<IsObjectHasUniqueSymbols<{ [SomeUniqueSymbol]: number }>, true>,
  IsEqual<IsObjectHasUniqueSymbols<{ [SomeUniqueSymbol]: number; prop: number }>, true>
>

// export type StringifiedPropertyKey<K> = K extends string | number ? K : never

// type StringifiedPropertyKeyTest = Expects<
//   IsEqual<PropertyKey, string | number | symbol>,
//   IsEqual<StringifiedPropertyKey<keyof Record<string | number | symbol, unknown>>, string | number>,
//   IsEqual<StringifiedPropertyKey<keyof { asd: unknown }>, 'asd'>,
//   IsEqual<keyof unknown[], number | typeof Symbol.iterator>,
//   IsEqual<StringifiedPropertyKey<keyof unknown[]>, number>
// >
