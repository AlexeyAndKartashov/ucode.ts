import { isInfinite, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from '../core/validator.uc.ts'

export const infinityName = 'infinity'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [infinityName]: ZoudInfinity
  }
  interface ZoudIssueData {
    NUMBER_INVALID_INFINITY: null
  }
}

export interface ZoudInfinity extends SchemaBase<Float> {
  name: typeof infinityName
}

let prototype: SchemaProto<ZoudInfinity>

export function infinity(): ZoudInfinity {
  prototype ??= setPrototypeOf<SchemaProto<ZoudInfinity>>()(SchemaBaseProto)({
    [_type]: null as unknown as Float,

    [_check](ctx) {
      const { value } = ctx
      isInfinite(value) || ctx.addIssue(createIssue('NUMBER_INVALID_INFINITY', { input: value }))
    },
  })

  return setPrototypeOf<ZoudInfinity>()(prototype)({ name: infinityName })
}
