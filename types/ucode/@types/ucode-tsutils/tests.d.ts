// import {} from 'tsd'
import type { IsNever } from './is'

declare global {
  interface TESTS_ENABLED {
    asd: never
  }
}

type IS_TESTS_ENABLED = IsNever<keyof TESTS_ENABLED> extends true ? false : true

// export type TEqual<X, Y> = (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false
// prettier-ignore
export type IsEqual<X, Y, TExpected extends boolean = true> =
  IS_TESTS_ENABLED extends true
    ? (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2
      // is equal
      ? TExpected extends true ? true : false
      // isn't equal
      : TExpected extends true ? false : true
    : true

// prettier-ignore
export type IsNotEqual<X, Y> =
  IS_TESTS_ENABLED extends true
    ? IsEqual<X, Y, false>
    : true

// export type TExtends<X, Y> = X extends Y ? true : false
// prettier-ignore
export type IsExtends<X, Y, TExpected extends boolean = true> =
  IS_TESTS_ENABLED extends true
    ? X extends Y
      // is extends
      ? TExpected extends true ? true : false
      // isn't extends
      : TExpected extends true ? false : true
    : true

// prettier-ignore
export type IsNotExtends<X, Y> =
  IS_TESTS_ENABLED extends true
    ? IsExtends<X, Y, false>
    : true

export type Expect<T extends true> = T
export type Expects<
  T extends true,
  U extends true = true,
  X extends true = true,
  Y extends true = true,
  Q extends true = true,
  W extends true = true,
  E extends true = true,
  R extends true = true,
  I extends true = true,
  O extends true = true,
  P extends true = true,
  A extends true = true,
  S extends true = true,
  D extends true = true,
  F extends true = true,
  G extends true = true,
  H extends true = true,
  J extends true = true,
  K extends true = true,
  L extends true = true,
  Z extends true = true,
  C extends true = true,
  V extends true = true,
  B extends true = true,
  N extends true = true,
  M extends true = true,
  TT extends true = true,
  TU extends true = true,
  TX extends true = true,
  TY extends true = true,
  TQ extends true = true,
  TW extends true = true,
  TE extends true = true,
  TR extends true = true,
  TI extends true = true,
  TO extends true = true,
  TP extends true = true,
  TA extends true = true,
  TS extends true = true,
  TD extends true = true,
  TF extends true = true,
  TG extends true = true,
  TH extends true = true,
  TJ extends true = true,
  TK extends true = true,
  TL extends true = true,
  TZ extends true = true,
  TC extends true = true,
  TV extends true = true,
  TB extends true = true,
  TN extends true = true,
  TM extends true = true,
> = T
