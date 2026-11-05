import { isBoolean, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from './core/utils/issue.uc.ts'
import { _check, _type } from './core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

export const booleanName = 'boolean'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [booleanName]: ZoudBoolean
  }
  interface ZoudIssueData {
    BOOLEAN_INVALID: null
  }
}

export interface ZoudBoolean extends SchemaBase<boolean> {
  name: typeof booleanName
}

let prototype: SchemaProto<ZoudBoolean>

export function boolean(): ZoudBoolean {
  prototype ??= setPrototypeOf<SchemaProto<ZoudBoolean>>()(SchemaBaseProto)({
    [_type]: null as unknown as boolean,

    [_check](ctx) {
      const { value } = ctx
      isBoolean(value) || ctx.addIssue(createIssue('BOOLEAN_INVALID', { input: value }))
    },
  })

  return setPrototypeOf<ZoudBoolean>()(prototype)({ name: booleanName })
}
