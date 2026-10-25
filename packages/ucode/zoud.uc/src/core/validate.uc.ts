import { unwrapFactory } from 'zoud.uc'
import { _check } from './symbols.uc.ts'
import type { Infer, ValidatorArg } from './validator.uc.ts'

export function validate<V extends ValidatorArg>(schema: V, arg: unknown): arg is Infer<V> {
  return !length(unwrapFactory(schema)[_check](arg, true))
}
