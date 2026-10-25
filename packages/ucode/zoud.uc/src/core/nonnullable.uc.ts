import { assertType } from 'ucode-loudash'
import { nonNullishName } from './nonnullish.uc.ts'
import { nonOptionalName } from './nonoptional.uc.ts'
import { nullableName } from './nullable.uc.ts'
import { nullishName } from './nullish.uc.ts'
import { optionalName } from './optional.uc.ts'
import { _check, _issues, _nullable, _optional, _type, _validator } from './symbols.uc.ts'
import { type MaybeFactory, unwrapFactory } from './utils.uc.ts'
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

export const nonNullableName = 'nonnullable'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nonNullableName]: ZoudNonNullable
  }
}

export type ZoudNonNullable<A extends ValidatorArg = ValidatorArg> = _NonNullable<UnwrapValidatorArg<A>>
type _NonNullable<
  V extends Validator,
  VU extends Validator = V extends { name: ValidatorNullableOptionalMethods; [_validator]: ValidatorArg } ? V[typeof _validator] : V,
> = Validator<
  Exclude<Infer<V>, null>,
  {
    name: typeof nonNullableName
    [_nullable]: false
    [_optional]: MaybeFactory<V[typeof _optional]>
    [_validator]: ValidatorArg<VU>
    unwrap(): VU
  },
  typeof nonNullableName
>

const NonNullableProto: ValidatorImpl<ZoudNonNullable> = {
  name: nonNullableName,
  [_type]: null,
  [_validator]: null as unknown as ValidatorArg,

  [_issues](arg, failFast) {
    assertType<ZoudNonNullable>(this)
    return unwrapFactory(this[_validator])[_issues](arg, failFast)
  },

  unwrap() {
    return unwrapFactory(this[_validator])
  },
}

export function nonnullable<const V extends ValidatorArg>(arg: V): Readonly<ZoudNonNullable<V>>
export function nonnullable(arg: ValidatorArg): ZoudNonNullable {
  let v: Validator
  let vu: Validator

  return {
    ...ValidatorProto,
    ...NonNullableProto,
    [_nullable]: false,
    [_optional]: () => {
      v ??= unwrapFactory(arg)
      return unwrapFactory(v[_optional]) ?? false
    },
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
