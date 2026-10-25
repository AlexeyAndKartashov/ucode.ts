import { assertType } from 'ucode-loudash'
import { nonNullableName } from './nonnullable.uc.ts'
import { nonNullishName } from './nonnullish.uc.ts'
import { nonOptionalName } from './nonoptional.uc.ts'
import { nullableName } from './nullable.uc.ts'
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

export const nullishName = 'nullish'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nullishName]: ZoudNullish
  }
}

export type ZoudNullish<A extends ValidatorArg = ValidatorArg> = _Nullish<UnwrapValidatorArg<A>>
type _Nullish<
  V extends Validator,
  VU extends Validator = V extends { name: ValidatorNullableOptionalMethods; [_validator]: ValidatorArg } ? V[typeof _validator] : V,
> = Validator<
  Infer<V> | null | undefined,
  {
    name: typeof nullishName
    [_nullable]: false
    [_optional]: false
    [_validator]: ValidatorArg<VU>
    unwrap(): VU
  },
  typeof nullishName | typeof nullableName | typeof optionalName
>

const NullishProto: ValidatorImpl<ZoudNullish> = {
  name: nullishName,
  [_type]: null,
  [_validator]: null as unknown as ValidatorArg,

  [_issues](arg, failFast) {
    assertType<ZoudNullish>(this)
    return unwrapFactory(this[_validator])[_issues](arg, failFast)
  },

  unwrap() {
    return unwrapFactory(this[_validator])
  },
}

export function nullish<const V extends ValidatorArg>(arg: V): Readonly<ZoudNullish<V>>
export function nullish(arg: ValidatorArg): ZoudNullish {
  let v: Validator
  let vu: Validator

  return {
    ...ValidatorProto,
    ...NullishProto,
    [_nullable]: false,
    [_optional]: false,
    [_validator]: () => {
      if (!vu) {
        v ??= unwrapFactory(arg)
        assertType<KnownValidator>(v)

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
