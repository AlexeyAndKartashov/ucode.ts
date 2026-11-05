import { setPrototypeOf } from 'ucode-loudash'
import { _check } from '../core/utils/symbols.uc.ts'
import type { SchemaProto } from '../core/validator.uc.ts'
import { getStringProto } from '../strings/string.uc.ts'
import type { ZoudString } from '../z.uc.ts'

const coercedStringName = 'coercedString'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [coercedStringName]: ZoudCoercedString
  }
}

export interface ZoudCoercedString extends Omit<ZoudString, 'name'> {
  name: typeof coercedStringName
}

let prototype: SchemaProto<ZoudCoercedString>

export function string(): ZoudCoercedString {
  prototype ??= setPrototypeOf<SchemaProto<ZoudCoercedString>>()(getStringProto())({
    [_check](ctx) {
      ctx.value = `${ctx.value}`
    },
  })

  return setPrototypeOf<ZoudCoercedString>()(prototype)({ name: coercedStringName })
}
