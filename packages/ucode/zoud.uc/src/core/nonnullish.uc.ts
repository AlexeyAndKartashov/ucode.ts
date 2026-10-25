import { assertType } from 'ucode-loudash'
import { nonNullableName } from './nonnullable.uc.ts'
import { nonOptionalName } from './nonoptional.uc.ts'
import { nullableName } from './nullable.uc.ts'
import { nullishName } from './nullish.uc.ts'
import { optionalName } from './optional.uc.ts'
import { _issues, _nullable, _optional, _type, _validator } from './symbols.uc.ts'
import { unwrapFactory } from './utils.uc.ts'
import {
  type Infer,
  type KnownValidator,
  type UnwrapValidatorArg,
  type Validator,
  type ValidatorArg,
  type ValidatorImpl,
  type ValidatorNullableOptionalMethods,
  ValidatorProto,
} from './validator.uc.ts'

export const nonNullishName = 'nonnullish'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nonNullishName]: ZoudNonNullish
  }
}

export type ZoudNonNullish<A extends ValidatorArg = ValidatorArg> = _NonNullish<UnwrapValidatorArg<A>>
type _NonNullish<
  V extends Validator,
  VU extends Validator = V extends { name: ValidatorNullableOptionalMethods; [_validator]: ValidatorArg } ? V[typeof _validator] : V,
> = Validator<
  Exclude<Infer<V>, null | undefined>,
  {
    name: typeof nonNullishName
    [_nullable]: false
    [_optional]: false
    [_validator]: ValidatorArg<VU>
    unwrap(): VU
  },
  typeof nonNullishName | typeof nonNullableName | typeof nonOptionalName
>

const NonNullishProto: ValidatorImpl<ZoudNonNullish> = {
  name: nonNullishName,
  [_type]: null,
  [_validator]: null as unknown as ValidatorArg,

  [_issues](arg, failFast) {
    assertType<ZoudNonNullish>(this)
    return unwrapFactory(this[_validator])[_issues](arg, failFast)
  },

  unwrap() {
    return unwrapFactory(this[_validator])
  },
}

export function nonnullish<const V extends ValidatorArg>(arg: V): Readonly<ZoudNonNullish<V>>
export function nonnullish(arg: ValidatorArg): ZoudNonNullish {
  let v: KnownValidator
  let vu: Validator

  return {
    ...ValidatorProto,
    ...NonNullishProto,
    [_nullable]: false,
    [_optional]: false,
    [_validator]: () => {
      if (!vu) {
        v ??= unwrapFactory(arg) as KnownValidator
        switch (v.name) {
          case nonNullableName:
          case nonNullishName:
          case nonOptionalName:
          case nullableName:
          case nullishName:
          case optionalName:
            vu = unwrapFactory(v[_validator])
            break
          default:
            vu = v
        }
      }

      return vu
    },
  }
}
