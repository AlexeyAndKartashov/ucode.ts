import { type ZoudCheck, createCheck } from './check.uc.ts'

export type ZoudOverwriteFn<T> = (arg: T) => T

export function overwrite<T>(fn: ZoudOverwriteFn<T>): ZoudCheck<T> {
  return createCheck((ctx) => {
    ctx.value = fn(ctx.value)
  })
}
