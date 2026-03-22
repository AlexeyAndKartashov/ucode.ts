import type { Expects, IsEqual } from './tests'

export type TPrimitive = string | number | boolean | symbol | bigint

export type Maybe<T> = T | null

export type MaybePromise<T> = T | Promise<T>

export type Satisfies<T extends U, U> = T

declare const __brand: unique symbol
export type Brand<T extends TPrimitive | object, B extends string> = T & {
  readonly [__brand]: B
}

// https://github.com/microsoft/TypeScript/issues/29729#issuecomment-700527227
// export type LiteralUnion<T extends U, U = string> = T | (U & Record<never, never>)
export type LiteralUnion<T extends U, U = string> = T | (U extends any ? U & Record<never, never> : never)

export type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never

export type IntersectUnions<T, U = T, S = T, I = T> = Extract<I, Extract<S, Extract<U, Extract<T, U>>>>

type IntersectUnionsTest = Expects<
  IsEqual<IntersectUnions<'a' | 'b'>, 'a' | 'b'>,
  IsEqual<IntersectUnions<'a' | 'b', 'b' | 'c'>, 'b'>,
  IsEqual<IntersectUnions<'a' | 'b', 'b' | 'c', 'b' | 'd'>, 'b'>,
  IsEqual<IntersectUnions<'a' | 'b', 'b' | 'c', 'c' | 'd'>, never>,
  IsEqual<IntersectUnions<string, number>, never>
>
