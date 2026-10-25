import { isBoolean } from 'ucode-loudash'
import { createIssue } from './core/issue.uc.ts'
import { _issues, _type } from './core/symbols.uc.ts'
import { type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const booleanName = 'boolean'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [booleanName]: ZoudBoolean
  }
  interface ZoudIssueData {
    BOOLEAN_INVALID: null
  }
}

export type ZoudBoolean = Validator<boolean, { name: typeof booleanName }>

const BooleanProto: ValidatorImpl<ZoudBoolean> = {
  name: booleanName,
  [_type]: null as unknown as boolean,

  [_issues](arg) {
    return !isBoolean(arg) ? [createIssue('BOOLEAN_INVALID')] : []
  },
}

export function boolean(): Readonly<ZoudBoolean> {
  return {
    ...ValidatorProto,
    ...BooleanProto,
  }
}
