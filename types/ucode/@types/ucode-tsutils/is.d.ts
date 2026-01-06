import type { Expects, IsEqual } from './tests'

type IfAny<T, Y = true, N = false> = 0 extends 1 & T ? Y : N

export type IsAny<T> = IfAny<T>

// prettier-ignore
export type IsUnknown<T> = IsAny<T> extends false
  ? unknown extends T
    ? true
    : false
  : false

type IsUnknownTest = Expects<
  IsEqual<IsUnknown<unknown>, true>,
  IsEqual<IsUnknown<unknown | string>, true>,
  IsEqual<IsUnknown<any>, false>,
  IsEqual<IsUnknown<{}>, false>,
  IsEqual<IsUnknown<number>, false>,
  IsEqual<IsUnknown<never>, false>
>

export type IsNever<T> = [T] extends [never] ? true : false

export type AssertNever<T> = [T] extends [never] ? void : never

// prettier-ignore
type IsNeverTest = Expects<
  IsEqual<IsNever<never>, true>,
  IsEqual<IsNever<unknown>, false>,
  IsEqual<IsNever<any>, false>,
  IsEqual<IsNever<string>, false>,
  IsEqual<IsNever<string | never>, false>,
  IsEqual<IsNever<string | number>, false>
>

// prettier-ignore
export type IsUnion<T, U = T> =
  T extends U
    ? [U] extends [T]
      ? false
      : true
    : false

// prettier-ignore
type IsUnionTest = Expects<
  IsEqual<IsUnion<string>, false>,
  IsEqual<IsUnion<string | number>, true>
>
