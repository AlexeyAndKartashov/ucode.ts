import { isSymbol, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from './core/utils/issue.uc.ts'
import { _check, _type } from './core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

export const symbolName = 'symbol'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [symbolName]: ZoudSymbol
  }
  interface ZoudIssueData {
    SYMBOL_INVALID: null
  }
}

export interface ZoudSymbol extends SchemaBase<symbol> {
  name: typeof symbolName
}

let prototype: SchemaProto<ZoudSymbol>

export function symbol(): ZoudSymbol {
  prototype ??= setPrototypeOf<SchemaProto<ZoudSymbol>>()(SchemaBaseProto)({
    [_type]: null as unknown as symbol,

    [_check](ctx) {
      const { value } = ctx
      isSymbol(value) || ctx.addIssue(createIssue('SYMBOL_INVALID', { input: value }))
    },
  })

  return setPrototypeOf<ZoudSymbol>()(prototype)({ name: symbolName })
}
