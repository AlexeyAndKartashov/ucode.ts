import { isArray, isFinite, isNumber, isPlainObject, isString } from 'ucode-loudash'
import type { ZoudCheckCtx } from '../core/check.uc.ts'

export function whenIsString(ctx: ZoudCheckCtx): boolean {
  return isString(ctx.value)
}

export function whenIsArray(ctx: ZoudCheckCtx): boolean {
  return isArray(ctx.value)
}

export function whenIsNumber(ctx: ZoudCheckCtx): boolean {
  return isNumber(ctx.value) && isFinite(ctx.value)
}

export function whenIsPlainObject(ctx: ZoudCheckCtx): boolean {
  return isPlainObject(ctx.value)
}

export function whenAlwaysTrue(): boolean {
  return true
}
