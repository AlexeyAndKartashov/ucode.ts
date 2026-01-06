import type { IsNever } from './is'
import type { Expects, IsEqual } from './tests'

export type MaybeArray<T> = T | readonly T[]

export type ArrayItem<T extends readonly unknown[]> = T[number]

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

// // prettier-ignore
// export type IsMaybeNestedArray<T> =
//   IsNever<
//     T extends ReadonlyArray<infer Item>
//       ? Item extends ReadonlyArray<infer ItemNested>
//         ? ItemNested
//         : never
//       : never
//   > extends true
//     ? false
//     : true
