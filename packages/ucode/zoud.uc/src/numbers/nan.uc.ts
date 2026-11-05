import { isNaN, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from '../core/validator.uc.ts'

export const nanName = 'nan'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nanName]: ZoudNaN
  }
  interface ZoudIssueData {
    NUMBER_INVALID_NAN: null
  }
}

export interface ZoudNaN extends SchemaBase<NaN> {
  name: typeof nanName
}

let prototype: SchemaProto<ZoudNaN>

export function nan(): ZoudNaN {
  prototype ??= setPrototypeOf<SchemaProto<ZoudNaN>>()(SchemaBaseProto)({
    [_type]: null as unknown as NaN,

    [_check](ctx) {
      const { value } = ctx
      isNaN(value) || ctx.addIssue(createIssue('NUMBER_INVALID_NAN', { input: value }))
    },
  })

  return setPrototypeOf<ZoudNaN>()(prototype)({ name: nanName })
}
