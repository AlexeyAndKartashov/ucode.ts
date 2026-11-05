import { isInt32, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import type { SchemaProto } from '../core/validator.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const int32Name = 'int32'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [int32Name]: ZoudInt32
  }
  interface ZoudIssueData {
    NUMBER_INVALID_INT32: null
  }
}

export interface ZoudInt32 extends Omit<ZoudNumber, 'name' | typeof _type> {
  name: typeof int32Name
  [_type]: Int32
}

let prototype: SchemaProto<ZoudInt32>

export function int32(): ZoudInt32 {
  prototype ??= setPrototypeOf<SchemaProto<ZoudInt32>>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _type>)({
    [_type]: null as unknown as Int32,

    [_check](ctx) {
      const { value } = ctx
      isInt32(value) || ctx.addIssue(createIssue('NUMBER_INVALID_INT32', { input: value }))
    },
  })

  return setPrototypeOf<ZoudInt32>()(prototype)({ name: int32Name })
}
