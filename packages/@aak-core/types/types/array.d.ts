/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TStringified } from './base'
import type { IsNever } from './is'
import type { Expects, IsEqual } from './tests'
import type { ReportError } from './utils'

export type TStrictEmptyArray = never[]

// prettier-ignore
export type IsStrictEmptyArray<T> =
  T extends ReadonlyArray<unknown>
    ? IsNever<ArrayItem<T>>
    : false

type IsStrictEmptyArrayTest = Expects<
  IsEqual<IsStrictEmptyArray<[]>, true>,
  IsEqual<IsStrictEmptyArray<TStrictEmptyArray>, true>,
  IsEqual<IsStrictEmptyArray<string[]>, false>,
  IsEqual<IsStrictEmptyArray<[] | string[]>, boolean>
>

// prettier-ignore
export type NonEmptyArray<T = unknown, RO extends boolean = false> =
  RO extends true
    ? readonly [T, ...T[]]
    : [T, ...T[]]

export type MaybeArray<T, Readonly extends boolean = true> = T | (Readonly extends true ? readonly T[] : T[])

export type ArrayItem<T extends readonly unknown[]> = T[number]

// prettier-ignore
export type IsArray<T> = T extends ReadonlyArray<unknown> ? true : false

type IsArrayTest = Expects<
  IsEqual<IsArray<unknown[]>, true>,
  IsEqual<IsArray<readonly unknown[]>, true>,
  IsEqual<IsArray<[unknown]>, true>,
  IsEqual<IsArray<readonly [unknown]>, true>,
  IsEqual<IsArray<[string, ...number[]]>, true>,
  IsEqual<IsArray<{}>, false>,
  IsEqual<IsArray<null>, false>,
  IsEqual<IsArray<{} | []>, boolean>
>

// prettier-ignore
export type IsTuple<T> =
  IsArray<T> extends true
    ? any[] extends T
      ? false
      : true
    : false

type IsTupleTest = Expects<
  IsEqual<IsTuple<unknown[]>, false>,
  IsEqual<IsTuple<readonly unknown[]>, false>,
  IsEqual<IsTuple<[unknown]>, true>,
  IsEqual<IsTuple<readonly [unknown]>, true>,
  IsEqual<IsTuple<[string, ...number[]]>, true>
>

// prettier-ignore
export type UnwrapArray<T> =
  T extends ReadonlyArray<unknown>
    ? ArrayItem<T>
    : T

// prettier-ignore
export type ToArray<T> =
  // arrays or tuples
  | (
      T extends ReadonlyArray<unknown>
        // ? IsTuple<T> extends false
        ? any[] extends T
          // arrays
          ? Array<T[number]> // not readonly
          // tuples
          : (T extends readonly [...infer Items] ? [...Items] : T) // not readonly
        : never
    )
  // rest types
  | (
      Array<T extends ReadonlyArray<unknown> ? never : T> extends infer Arr
        ? Arr extends never[]
          ? never
          : Arr
        : never
    )

type ToArrayTests = Expects<
  IsEqual<ToArray<string | number>, Array<string | number>>,
  IsEqual<ToArray<Array<string | number>>, Array<string | number>>,
  IsEqual<ToArray<MaybeArray<string | number>>, Array<string | number>>,
  IsEqual<ToArray<Array<string | number> | string | boolean>, Array<string | number> | Array<string | boolean>>,
  IsEqual<ToArray<ReadonlyArray<string | number> | string | boolean>, Array<string | number> | Array<string | boolean>>,
  IsEqual<
    ToArray<readonly [string, number] | ReadonlyArray<string | number> | string | boolean>,
    [string, number] | Array<string | number> | Array<string | boolean>
  >
>

// prettier-ignore
export type JoinArray<T extends readonly (string | number | boolean)[], D extends string> =
  T extends readonly [infer First extends (string | number | boolean), ...infer Rest extends readonly (string | number | boolean)[]]
    // ? Rest['length'] extends 0
    ? Rest extends []
      ? `${First}`
      : `${First}${D}${JoinArray<Rest, D>}`
    : ''

type JoinArrayJoinTest = Expects<
  IsEqual<JoinArray<['qwe', 'asd'], ' '>, 'qwe asd'>,
  IsEqual<JoinArray<['qwe', 'asd'] | ['qwe', number, 'asd'], ', '>, `qwe, asd` | `qwe, ${number}, asd`>
>

// prettier-ignore
export type ExtractArrayDuplicates<
  T extends ReadonlyArray<any>,
  Acc = never
> = T extends readonly [infer F, ...infer R]
  ? F extends R[number]
    ? ExtractArrayDuplicates<R, Acc | F>
    : ExtractArrayDuplicates<R, Acc>
  : Acc

type ExtractArrayDuplicatesTest = Expects<
  IsEqual<ExtractArrayDuplicates<[]>, never>,
  IsEqual<ExtractArrayDuplicates<['asd', 'zxc']>, never>,
  IsEqual<ExtractArrayDuplicates<['asd', 'zxc', 'asd']>, 'asd'>,
  IsEqual<ExtractArrayDuplicates<['asd', 'zxc', 'asd', 'zxc']>, 'asd' | 'zxc'>
>

// prettier-ignore
export type StrictArrayItems<I, A extends ReadonlyArray<unknown>> =
  IsNever<Exclude<I, A[number]>> extends true
    ? IsNever<Exclude<A[number], I>> extends true
      ? IsNever<ExtractArrayDuplicates<A>> extends true
        ? A
        : ReportError<`Has duplicates: ${Extract<ExtractArrayDuplicates<A>, TStringified>}`>
      : ReportError<`Extra keys found: ${Extract<Exclude<A[number], I>, TStringified>}`>
    : ReportError<`Missing keys: ${Extract<Exclude<I, A[number]>, TStringified>}`>

// todo type StrictArrayItemsTest =
