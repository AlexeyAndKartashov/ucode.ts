import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { nonNullableName } from './nonnullable.uc.ts'
import { nonNullishName } from './nonnullish.uc.ts'
import { nonOptionalName } from './nonoptional.uc.ts'
import { nullableName } from './nullable.uc.ts'
import { nullishName } from './nullish.uc.ts'
import { ensureSchema } from './utils/isSchema.uc.ts'
import { _check, _default, _getDefault, _getPrefault, _nullable, _optional, _parse, _prefault, _schema, _type } from './utils/symbols.uc.ts'
import { type UnwrapGetter, unwrapGetter } from './utils/unwrapGetter.uc.ts'
import {
  type Infer,
  type KnownSchema,
  type NullablesOptionalsValidatorsName,
  type Schema,
  type SchemaBase,
  SchemaBaseProto,
  type SchemaProto,
} from './validator.uc.ts'

export const optionalName = 'optional'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [optionalName]: ZoudOptional
  }
}

export interface ZoudOptional<A extends Schema = Schema> extends _ZoudOptional<UnwrapGetter<A>> {}
interface _ZoudOptional<
  V extends SchemaBase,
  VU extends SchemaBase = V extends { name: NullablesOptionalsValidatorsName; [_schema]: Schema } ? V[typeof _schema] : V,
> extends SchemaBase<Infer<V> | undefined> {
  name: typeof optionalName
  [_optional]: true
  [_nullable]: V[typeof _nullable]
  [_schema]: Schema<VU>

  unwrap<Self extends ZoudOptional>(this: Self): VU
}

let prototype: SchemaProto<ZoudOptional>

export function optional<const V extends Schema>(arg: V): ZoudOptional<V>
export function optional(arg: Schema): ZoudOptional {
  prototype ??= setPrototypeOf<SchemaProto<ZoudOptional>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudOptional>(this)
      ctx.takeFrom(ensureSchema(this[_schema], optionalName)[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return unwrapGetter(this[_schema])
    },
  })

  let v: SchemaBase
  let vu: SchemaBase

  return setPrototypeOf<ZoudOptional>()(prototype)({
    name: optionalName,

    [_optional]: true,
    [_nullable]: () => {
      v ??= unwrapGetter(arg)
      return unwrapGetter(v[_nullable]) ?? false
    },
    [_default]: () => {
      v ??= unwrapGetter(arg)
      return v[_getDefault]()
    },
    [_prefault]: () => {
      v ??= unwrapGetter(arg)
      return v[_getPrefault]()
    },
    [_schema]: () => {
      if (!vu) {
        v ??= unwrapGetter(arg)
        assertIs<KnownSchema>(v)

        switch (v.name) {
          case nonNullableName:
          case nonNullishName:
          case nonOptionalName:
          case nullableName:
          case nullishName:
          case optionalName:
            vu = unwrapGetter(v[_schema])
            break
          default:
            vu = v
        }
      }

      return vu
    },

    // [_extends](other) {
    //   assertIs<ZoudOptional>(this)

    //   const o = (() => {
    //     switch (other.name) {
    //       case nonNullableName:
    //       case nonNullishName:
    //       case nonOptionalName:
    //       case nullableName:
    //       case nullishName:
    //       case optionalName:
    //         return other.unwrap()
    //       default:
    //         return other
    //     }
    //   })()

    //   return this.unwrap().isExtends(o)
    // },
  })
}
