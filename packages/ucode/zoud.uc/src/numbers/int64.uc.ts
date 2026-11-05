import { isInt64, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import type { SchemaProto } from '../core/validator.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const int64Name = 'int64'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [int64Name]: ZoudInt64
  }
  interface ZoudIssueData {
    NUMBER_INVALID_INT64: null
  }
}

export interface ZoudInt64 extends Omit<ZoudNumber, 'name' | typeof _type> {
  name: typeof int64Name
  [_type]: Int64
}

let prototype: SchemaProto<ZoudInt64>

export function int64(): ZoudInt64 {
  prototype ??= setPrototypeOf<SchemaProto<ZoudInt64>>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _type>)({
    [_type]: null as unknown as Int64,

    [_check](ctx) {
      const { value } = ctx
      isInt64(value) || ctx.addIssue(createIssue('NUMBER_INVALID_INT64', { input: value }))
    },
  })

  return setPrototypeOf<ZoudInt64>()(prototype)({ name: int64Name })
}
