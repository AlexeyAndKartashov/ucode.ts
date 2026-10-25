import { isFunction, isNonNullable } from 'ucode-loudash'

export function clampMax(min: number, max: number | null): number | null {
  return isNonNullable(max) && max < min ? min : max
}

export function clampMin(min: number | null, max: number): number | null {
  return isNonNullable(min) && min > max ? max : min
}

export type MaybeFactory<R> = R | (() => R)
export type UnwrapFactory<W> = W extends () => infer R ? R : W

export function unwrapFactory<W extends MaybeFactory<unknown>>(arg: W): UnwrapFactory<W> {
  return isFunction(arg) ? arg() : (arg as UnwrapFactory<W>)
}
