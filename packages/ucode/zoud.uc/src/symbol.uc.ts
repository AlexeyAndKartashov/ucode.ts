import { isSymbol } from 'ucode-loudash'
import { createIssue } from './core/issue.uc.ts'
import { _issues, _type } from './core/symbols.uc.ts'
import { type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const symbolName = 'symbol'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [symbolName]: ZoudSymbol
  }
  interface ZoudIssueData {
    SYMBOL_INVALID: null
  }
}

export type ZoudSymbol = Validator<symbol, { name: typeof symbolName }>

const SymbolProto: ValidatorImpl<ZoudSymbol> = {
  name: symbolName,
  [_type]: null as unknown as symbol,

  [_issues](arg) {
    return isSymbol(arg) ? [] : [createIssue('SYMBOL_INVALID')]
  },
}

export function symbol(): Readonly<ZoudSymbol> {
  return {
    ...ValidatorProto,
    ...SymbolProto,
  }
}
