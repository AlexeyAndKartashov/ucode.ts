import { setPrototypeOf } from 'ucode-loudash'
import { _check, _nullable, _type } from './core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

export const unknownName = 'unknown'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [unknownName]: ZoudUnknown
  }
}

export interface ZoudUnknown extends SchemaBase<unknown> {
  name: typeof unknownName
  [_nullable]: true
}

let prototype: SchemaProto<ZoudUnknown>

export function unknown(): ZoudUnknown {
  prototype ??= setPrototypeOf<SchemaProto<ZoudUnknown>>()(SchemaBaseProto)({
    [_type]: null,
    [_check]() {},
  })

  return setPrototypeOf<ZoudUnknown>()(prototype)({
    name: unknownName,
    [_nullable]: true,
  })
}
