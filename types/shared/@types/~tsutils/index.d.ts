export type { CamelCase } from 'ts-essentials'

export type Maybe<T> = T | null

export type MaybeArray<T> = T | readonly T[]

export type ValueOf<T extends Record<string | number, unknown>> = T[keyof T]

// type TShape<TValues = unknown> = {
//   [k: PropertyKey]: TValues
// }
// export type TShape<V = unknown, K extends string | number = string | number> = Record<K, V>
// export type TShape<V = unknown, K extends keyof any = PropertyKey> = Record<K, V>

export type TShape<V = unknown, K extends keyof any = PropertyKey> = Record<K, V>
