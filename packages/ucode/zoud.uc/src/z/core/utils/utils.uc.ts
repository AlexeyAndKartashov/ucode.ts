import { isFunction, isNonNullable } from 'ucode-loudash'
import type { ZoudCore } from '../core.uc.ts'

export function clampMax(min: number, max: number | null): number | null {
  return isNonNullable(max) && max < min ? min : max
}

export function clampMin(min: number | null, max: number): number | null {
  return isNonNullable(min) && min > max ? max : min
}

export function proxyProp<W extends ZoudCore, S extends ZoudCore, K extends keyof (W | S)>(wrapper: W, inner: S, prop: K) {
  const val = inner[prop]

  if (isFunction(val)) {
    // @ts-expect-error
    wrapper[prop] = () => call(val, inner)
    // @ts-expect-error
    return wrapper[prop]()
  }

  // @ts-expect-error
  wrapper[prop] = val
  return val
}
