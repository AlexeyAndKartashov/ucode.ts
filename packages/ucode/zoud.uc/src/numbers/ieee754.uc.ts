import { isIeee754Number, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import type { SchemaProto } from '../core/validator.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

export const ieee754Name = 'ieee754'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [ieee754Name]: ZoudIeee754
  }
  interface ZoudIssueData {
    NUMBER_INVALID_IEEE754: null
  }
}

export interface ZoudIeee754 extends Omit<ZoudNumber, 'name' | typeof _type> {
  name: typeof ieee754Name
  [_type]: Ieee754Number
}

let prototype: SchemaProto<ZoudIeee754>

export function ieee754(): ZoudIeee754 {
  const numberProto = getNumberProto()
  prototype ??= setPrototypeOf<SchemaProto<ZoudIeee754>>()(numberProto as Omit<ReturnType<typeof getNumberProto>, typeof _type>)({
    [_type]: null as unknown as Ieee754Number,

    [_check](ctx) {
      const { value } = ctx
      isIeee754Number(value) || ctx.addIssue(createIssue('NUMBER_INVALID_IEEE754', { input: value }))
    },
  })

  return setPrototypeOf<ZoudIeee754>()(prototype)({ name: ieee754Name })
}
