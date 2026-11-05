import { _parse } from './core/utils/symbols.uc.ts'
import type { Infer, Schema } from './core/validator.uc.ts'
import { unwrapSchemaFactory } from './z.uc.ts'

export function validate<V extends Schema>(schema: V, arg: unknown): arg is Infer<V> {
  return unwrapSchemaFactory(schema).validate(arg)
}
