import { isUInt32, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import type { SchemaProto } from '../core/validator.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const uint32Name = 'uint32'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [uint32Name]: ZoudUInt32
  }
  interface ZoudIssueData {
    NUMBER_INVALID_UINT32: null
  }
}

export interface ZoudUInt32 extends Omit<ZoudNumber, 'name' | typeof _type> {
  name: typeof uint32Name
  [_type]: UInt32
}

let prototype: SchemaProto<ZoudUInt32>

export function uint32(): ZoudUInt32 {
  prototype ??= setPrototypeOf<SchemaProto<ZoudUInt32>>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _type>)({
    [_type]: null as unknown as UInt32,

    [_check](ctx) {
      const { value } = ctx
      isUInt32(value) || ctx.addIssue(createIssue('NUMBER_INVALID_UINT32', { input: value }))
    },
  })

  return setPrototypeOf<ZoudUInt32>()(prototype)({ name: uint32Name })
}
