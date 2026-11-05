import { isNonNullable } from 'ucode-loudash'

export function clampMax(min: number, max: number | null): number | null {
  return isNonNullable(max) && max < min ? min : max
}

export function clampMin(min: number | null, max: number): number | null {
  return isNonNullable(min) && min > max ? max : min
}
