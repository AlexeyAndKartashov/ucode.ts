import { setPrototypeOf } from 'ucode-loudash'
import { createIssue } from './core/utils/issue.uc.ts'
import { _check, _type } from './core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

export const neverName = 'never'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [neverName]: ZoudNever
  }
  interface ZoudIssueData {
    NEVER_INVALID: null
  }
}

export interface ZoudNever extends SchemaBase<never> {
  name: typeof neverName
}

let prototype: SchemaProto<ZoudNever>

export function never(): ZoudNever {
  prototype ??= setPrototypeOf<SchemaProto<ZoudNever>>()(SchemaBaseProto)({
    [_type]: null as never,

    [_check](ctx) {
      ctx.addIssue(createIssue('NEVER_INVALID', { input: ctx.value }))
    },

    // [_extends]() {
    //   return false
    // },
  })

  return setPrototypeOf<ZoudNever>()(prototype)({ name: neverName })
}
