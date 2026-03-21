import type { AssertNever, TStrictEmptyObject } from '@aak-core/types'

export function assertNever<T, U extends TStrictEmptyObject | AssertNever<T>[]>(arg: never | U): never {
  throw new Error(`Argument isn't never: ${arg}`)
}
