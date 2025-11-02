import type { Expects, IsEqual } from './tests'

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
