import { isInteger, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import type { SchemaProto } from '../core/validator.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const intName = 'int'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [intName]: ZoudInt
  }
  interface ZoudIssueData {
    NUMBER_INVALID_INT: null
  }
}

export interface ZoudInt extends Omit<ZoudNumber, 'name' | typeof _type> {
  name: typeof intName
  [_type]: Int
}

let prototype: SchemaProto<ZoudInt>

export function int(): ZoudInt {
  prototype ??= setPrototypeOf<SchemaProto<ZoudInt>>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _type>)({
    [_type]: null as unknown as Int,

    [_check](ctx) {
      const { value } = ctx
      isInteger(value) || ctx.addIssue(createIssue('NUMBER_INVALID_INT', { input: value }))
    },
  })

  return setPrototypeOf<ZoudInt>()(prototype)({ name: intName })
}
