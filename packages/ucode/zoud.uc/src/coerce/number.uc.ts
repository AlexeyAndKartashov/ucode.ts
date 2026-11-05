import { setPrototypeOf } from 'ucode-loudash'
import { _check } from '../core/utils/symbols.uc.ts'
import type { SchemaProto } from '../core/validator.uc.ts'
import { getNumberProto } from '../numbers/number.uc.ts'
import type { ZoudNumber } from '../z.uc.ts'

const coercedNumberName = 'coercedNumber'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [coercedNumberName]: ZoudCoercedNumber
  }
}

export interface ZoudCoercedNumber extends Omit<ZoudNumber, 'name'> {
  name: typeof coercedNumberName
}

let prototype: SchemaProto<ZoudCoercedNumber>

export function number(): ZoudCoercedNumber {
  prototype ??= setPrototypeOf<SchemaProto<ZoudCoercedNumber>>()(getNumberProto())({
    [_check](ctx) {
      ctx.value = +(ctx.value as any)
    },
  })

  return setPrototypeOf<ZoudCoercedNumber>()(prototype)({ name: coercedNumberName })
}
