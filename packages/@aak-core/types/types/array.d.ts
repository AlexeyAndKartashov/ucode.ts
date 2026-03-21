import type { Expects, IsEqual } from './tests'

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
  T extends readonly unknown[]
    ? ArrayItem<T>
    : T

export type NonEmptyArray<T> = [T, ...T[]]

// prettier-ignore
export type JoinArray<T extends readonly (string | number | boolean)[], D extends string> =
  T extends readonly [infer First extends (string | number | boolean), ...infer Rest extends readonly (string | number | boolean)[]]
    // ? Rest['length'] extends 0
    ? Rest extends []
      ? `${First}`
      : `${First}${D}${JoinArray<Rest, D>}`
    : ''

type JoinTest = Expects<
  IsEqual<JoinArray<['qwe', 'asd'], ' '>, 'qwe asd'>,
  IsEqual<JoinArray<['qwe', 'asd'] | ['qwe', number, 'asd'], ', '>, `qwe, asd` | `qwe, ${number}, asd`>
>
