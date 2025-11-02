import type { IsAny } from './is-any'
import type { Expects, IsEqual } from './tests'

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
