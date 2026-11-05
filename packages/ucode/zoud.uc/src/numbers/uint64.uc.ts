import { isUInt64, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import type { SchemaProto } from '../core/validator.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const uint64Name = 'uint64'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [uint64Name]: ZoudUInt64
  }
  interface ZoudIssueData {
    NUMBER_INVALID_UINT64: null
  }
}

export interface ZoudUInt64 extends Omit<ZoudNumber, 'name' | typeof _type> {
  name: typeof uint64Name
  [_type]: UInt64
}

let prototype: SchemaProto<ZoudUInt64>

export function uint64(): ZoudUInt64 {
  prototype ??= setPrototypeOf<SchemaProto<ZoudUInt64>>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _type>)({
    [_type]: null as unknown as UInt64,

    [_check](ctx) {
      const { value } = ctx
      isUInt64(value) || ctx.addIssue(createIssue('NUMBER_INVALID_UINT64', { input: value }))
    },
  })

  return setPrototypeOf<ZoudUInt64>()(prototype)({ name: uint64Name })
}
