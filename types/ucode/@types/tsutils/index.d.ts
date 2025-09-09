// type TShape<TValues = unknown> = {
//   [k: PropertyKey]: TValues
// }
// export type TShape<V = unknown, K extends string | number = string | number> = Record<K, V>
export type TShape<V = unknown, K extends keyof any = PropertyKey> = Record<K, V>
