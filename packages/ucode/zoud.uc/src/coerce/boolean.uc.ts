import { setPrototypeOf } from 'ucode-loudash'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import { SchemaBaseProto, type SchemaProto } from '../core/validator.uc.ts'
import type { Validator } from '../z.uc.ts'

const coercedBooleanName = 'coercedBoolean'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [coercedBooleanName]: ZoudCoercedBoolean
  }
}

export interface ZoudCoercedBoolean extends Validator<boolean> {
  name: typeof coercedBooleanName
}

let prototype: SchemaProto<ZoudCoercedBoolean>

export function boolean(): ZoudCoercedBoolean {
  prototype ??= setPrototypeOf<SchemaProto<ZoudCoercedBoolean>>()(SchemaBaseProto)({
    [_type]: null as unknown as boolean,

    [_check](ctx) {
      ctx.value = !!ctx.value
    },
  })

  return setPrototypeOf<ZoudCoercedBoolean>()(prototype)({ name: coercedBooleanName })
}
