import { setPrototypeOf } from 'ucode-loudash'
import { _check, _nullable, _type } from './core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

export const anyName = 'any'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [anyName]: ZoudAny
  }
}

export interface ZoudAny extends SchemaBase<any> {
  name: typeof anyName
  [_nullable]: true
}

let prototype: SchemaProto<ZoudAny>

export function any(): ZoudAny {
  prototype ??= setPrototypeOf<SchemaProto<ZoudAny>>()(SchemaBaseProto)({
    [_type]: null,
    [_check]() {},
  })

  return setPrototypeOf<ZoudAny>()(prototype)({
    name: anyName,
    [_nullable]: true,
  })
}
