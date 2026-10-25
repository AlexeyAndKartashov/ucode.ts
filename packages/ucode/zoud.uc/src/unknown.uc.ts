import { _issues, _nullable, _type } from './core/symbols.uc.ts'
import { type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const unknownName = 'unknown'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [unknownName]: ZoudUnknown
  }
}

export type ZoudUnknown = Validator<
  unknown,
  {
    name: typeof unknownName
    [_nullable]: true
  }
>

const UnknownProto: ValidatorImpl<ZoudUnknown> = {
  name: unknownName,
  [_type]: null,

  [_issues]() {
    return []
  },
}

export function unknown(): Readonly<ZoudUnknown> {
  return {
    ...ValidatorProto,
    ...UnknownProto,
    [_nullable]: true,
  }
}
