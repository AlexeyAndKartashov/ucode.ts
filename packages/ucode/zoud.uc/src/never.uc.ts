import { createIssue } from './core/issue.uc.ts'
import { _issues, _type } from './core/symbols.uc.ts'
import { type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const neverName = 'never'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [neverName]: ZoudNever
  }
  interface ZoudIssueData {
    NEVER_INVALID: null
  }
}

export type ZoudNever = Validator<never, { name: typeof neverName }>

const NeverProto: ValidatorImpl<ZoudNever> = {
  name: neverName,
  [_type]: null as never,

  [_issues]() {
    return [createIssue('NEVER_INVALID')]
  },
}

export function never(): Readonly<ZoudNever> {
  return {
    ...ValidatorProto,
    ...NeverProto,
  }
}
