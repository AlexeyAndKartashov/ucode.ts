/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { IsNever } from './is'
import type { Expects, IsEqual } from './tests'

export type * from '@aak-core/types/object'

// prettier-ignore
export type ObjectPaths<T extends object> =
  T extends any
    ? {
        [K in Exclude<keyof T, symbol>]-?:
          T[K] extends infer Val
            ? Val extends any
              ? IsNever<Val> extends true
                ? never
                : NonNullable<Val> extends object
                  ? ObjectPaths<NonNullable<Val>> extends infer Nested extends readonly unknown[]
                    ? IsNever<Nested> extends true
                      ? never
                      : [K, ...Nested]
                    : never
                  : [K]
              : never
            : never
      }[Exclude<keyof T, symbol>]
    : never

type ObjectPathsTest = Expects<
  IsEqual<ObjectPaths<unknown[]>, [number]>,
  IsEqual<ObjectPaths<{ asd: { zxc: unknown }; qwe?: unknown }>, ['asd', 'zxc'] | ['qwe']>,
  IsEqual<ObjectPaths<{}>, never>,
  IsEqual<ObjectPaths<{} | { asd: unknown }>, ['asd']>,
  IsEqual<ObjectPaths<{ asd: unknown } | { zxc: number }>, ['asd'] | ['zxc']>,
  IsEqual<ObjectPaths<{ asd: { zxc?: { qwe: string | { zxc: unknown } } } }>, ['asd', 'zxc', 'qwe'] | ['asd', 'zxc', 'qwe', 'zxc']>,
  IsEqual<ObjectPaths<{ asd: never }>, never>,
  IsEqual<ObjectPaths<{ asd: { nested1: never; nested2: unknown } }>, ['asd', 'nested2']>,
  IsEqual<ObjectPaths<{ asd: Array<{ zxc: unknown }> }>, ['asd', number, 'zxc']>,
  IsEqual<
    ObjectPaths<{
      asd: Array<{ zxc: unknown }>
      zxc: { nested1: never; nested2: unknown; nested3: { nested31: unknown } }
      sdf: never
    }>,
    ['asd', number, 'zxc'] | ['zxc', 'nested2'] | ['zxc', 'nested3', 'nested31']
  >
>
