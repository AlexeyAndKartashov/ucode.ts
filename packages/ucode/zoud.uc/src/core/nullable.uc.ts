import { assertType } from 'ucode-loudash'
import { nonNullableName } from './nonnullable.uc.ts'
import { nonNullishName } from './nonnullish.uc.ts'
import { nonOptionalName } from './nonoptional.uc.ts'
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

export const nullableName = 'nullable'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nullableName]: ZoudNullable
  }
}

export type ZoudNullable<A extends ValidatorArg = ValidatorArg> = _Nullable<UnwrapValidatorArg<A>>
type _Nullable<
  V extends Validator,
  VU extends Validator = V extends { name: ValidatorNullableOptionalMethods; [_validator]: ValidatorArg } ? V[typeof _validator] : V,
> = Validator<
  Infer<V> | null,
  {
    name: typeof nullableName
    [_nullable]: true
    [_optional]: MaybeFactory<V[typeof _optional]>
    [_validator]: ValidatorArg<VU>
    unwrap(): VU
  },
  typeof nullableName
>

const NullableProto: ValidatorImpl<ZoudNullable> = {
  name: nullableName,
  [_type]: null,
  [_validator]: null as unknown as ValidatorArg,

  [_issues](arg, failFast) {
    assertType<ZoudNullable>(this)
    return unwrapFactory(this[_validator])[_issues](arg, failFast)
  },

  unwrap() {
    return unwrapFactory(this[_validator])
  },
}

export function nullable<const V extends ValidatorArg>(arg: V): Readonly<ZoudNullable<V>>
export function nullable(arg: ValidatorArg): ZoudNullable {
  let v: Validator
  let vu: Validator

  return {
    ...ValidatorProto,
    ...NullableProto,
    [_nullable]: true,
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
