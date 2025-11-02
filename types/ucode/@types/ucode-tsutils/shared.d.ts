type Primitive = string | number | boolean

export type Maybe<T> = T | null

export type Satisfies<T extends U, U> = T

declare const __brand: unique symbol
type Brand<T, B extends string> = T & { [__brand]: B }

// https://github.com/microsoft/TypeScript/issues/29729#issuecomment-700527227
// export type LiteralUnion<T extends U, U = string> = T | (U & Record<never, never>)
export type LiteralUnion<T extends U, U = string> = T | (U extends any ? U & Record<never, never> : never)

export type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never
