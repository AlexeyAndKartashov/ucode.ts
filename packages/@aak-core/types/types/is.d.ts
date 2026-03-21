import type { Expects, IsEqual } from './tests'

export type IsAny<T> = 0 extends 1 & T ? true : false

// // prettier-ignore
// export type IsUnknown<T> =
//   IsAny<T> extends false
//     ? unknown extends T
//       ? true
//       : false
//     : false

// prettier-ignore
export type IsUnknown<T> =
  IsAny<T> extends false
    ? [unknown] extends [T]
      ? ([T] extends [unknown] ? true : false)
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

export type AssertNever<T> = [T] extends [never] ? T : never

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
