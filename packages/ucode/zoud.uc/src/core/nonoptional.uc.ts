import { assertType } from 'ucode-loudash'
import { nonNullableName } from './nonnullable.uc.ts'
import { nonNullishName } from './nonnullish.uc.ts'
import { nullableName } from './nullable.uc.ts'
import { nullishName } from './nullish.uc.ts'
import { optionalName } from './optional.uc.ts'
import { _issues, _nullable, _optional, _type, _validator } from './symbols.uc.ts'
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

export const nonOptionalName = 'nonoptional'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nonOptionalName]: ZoudNonOptional
  }
}

export type ZoudNonOptional<A extends ValidatorArg = ValidatorArg> = _NonOptional<UnwrapValidatorArg<A>>
type _NonOptional<
  V extends Validator,
  VU extends Validator = V extends { name: ValidatorNullableOptionalMethods; [_validator]: ValidatorArg } ? V[typeof _validator] : V,
> = Validator<
  Exclude<Infer<V>, undefined>,
  {
    name: typeof nonOptionalName
    [_optional]: false
    [_nullable]: MaybeFactory<V[typeof _nullable]>
    [_validator]: ValidatorArg<VU>
    unwrap(): VU
  },
  typeof nonOptionalName
>

const NonOptionalProto: ValidatorImpl<ZoudNonOptional> = {
  name: nonOptionalName,
  [_type]: null,
  [_validator]: null as unknown as ValidatorArg,

  [_issues](arg, failFast) {
    assertType<ZoudNonOptional>(this)
    return unwrapFactory(this[_validator])[_issues](arg, failFast)
  },

  unwrap() {
    return unwrapFactory(this[_validator])
  },
}

export function nonoptional<const V extends ValidatorArg>(arg: V): Readonly<ZoudNonOptional<V>>
export function nonoptional(arg: ValidatorArg): ZoudNonOptional {
  let v: Validator
  let vu: Validator

  return {
    ...ValidatorProto,
    ...NonOptionalProto,
    [_optional]: false,
    [_nullable]: () => {
      v ??= unwrapFactory(arg)
      return unwrapFactory(v[_nullable]) ?? false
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
