import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { nonNullableName } from './nonnullable.uc.ts'
import { nonOptionalName } from './nonoptional.uc.ts'
import { nullableName } from './nullable.uc.ts'
import { nullishName } from './nullish.uc.ts'
import { optionalName } from './optional.uc.ts'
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

export const nonNullishName = 'nonnullish'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nonNullishName]: ZoudNonNullish
  }
}

export interface ZoudNonNullish<A extends Schema = Schema> extends _ZoudNonNullish<UnwrapGetter<A>> {}
interface _ZoudNonNullish<
  V extends SchemaBase,
  VU extends SchemaBase = V extends { name: NullablesOptionalsValidatorsName; [_schema]: Schema } ? V[typeof _schema] : V,
> extends SchemaBase<Exclude<Infer<V>, null | undefined>> {
  name: typeof nonNullishName
  [_nullable]: false
  [_optional]: false
  [_schema]: Schema<VU>

  unwrap<Self extends ZoudNonNullish>(this: Self): VU
}

let prototype: SchemaProto<ZoudNonNullish>

export function nonnullish<const V extends Schema>(arg: V): ZoudNonNullish<V>
export function nonnullish(arg: Schema): ZoudNonNullish {
  prototype ??= setPrototypeOf<SchemaProto<ZoudNonNullish>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudNonNullish>(this)
      ctx.takeFrom(ensureSchema(this[_schema], nonNullishName)[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return unwrapGetter(this[_schema])
    },
  })

  let v: SchemaBase
  let vu: SchemaBase

  return setPrototypeOf<ZoudNonNullish>()(prototype)({
    name: nonNullishName,
    [_nullable]: false,
    [_optional]: false,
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
  })
}
