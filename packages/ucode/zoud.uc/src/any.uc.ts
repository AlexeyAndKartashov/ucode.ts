import { _issues, _nullable, _type } from './core/symbols.uc.ts'
import { type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const anyName = 'any'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [anyName]: ZoudAny
  }
}

export type ZoudAny = Validator<
  any,
  {
    name: typeof anyName
    [_nullable]: true
  }
>

const AnyProto: ValidatorImpl<ZoudAny> = {
  name: anyName,
  [_type]: null,

  [_issues]() {
    return []
  },
}

export function any(): Readonly<ZoudAny> {
  return {
    ...ValidatorProto,
    ...AnyProto,
    [_nullable]: true,
  }
}
