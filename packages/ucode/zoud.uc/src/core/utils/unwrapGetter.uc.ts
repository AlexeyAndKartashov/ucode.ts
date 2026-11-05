import { isFunction } from 'ucode-loudash'

export type Getter<R> = () => R
export type MaybeGetter<R> = R | (() => R)
export type UnwrapGetter<W> = W extends () => infer R ? R : W

export function unwrapGetter<W extends MaybeGetter<unknown>>(arg: W): UnwrapGetter<W> {
  return isFunction(arg) ? arg() : (arg as UnwrapGetter<W>)
}
