import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { nonNullableName } from './nonnullable.uc.ts'
import { nonNullishName } from './nonnullish.uc.ts'
import { nonOptionalName } from './nonoptional.uc.ts'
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

export const nullableName = 'nullable'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nullableName]: ZoudNullable
  }
}

export interface ZoudNullable<A extends Schema = Schema> extends _ZoudNullable<UnwrapGetter<A>> {}
interface _ZoudNullable<
  V extends SchemaBase,
  VU extends SchemaBase = V extends { name: NullablesOptionalsValidatorsName; [_schema]: Schema } ? V[typeof _schema] : V,
> extends SchemaBase<Infer<V> | null> {
  name: typeof nullableName
  [_nullable]: true
  [_optional]: V[typeof _optional]
  [_schema]: Schema<VU>

  unwrap<Self extends ZoudNullable>(this: Self): VU
}

let prototype: SchemaProto<ZoudNullable>

export function nullable<const V extends Schema>(arg: V): ZoudNullable<V>
export function nullable(arg: Schema): ZoudNullable {
  prototype ??= setPrototypeOf<SchemaProto<ZoudNullable>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudNullable>(this)
      ctx.takeFrom(ensureSchema(this[_schema], nullableName)[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return unwrapGetter(this[_schema])
    },
  })

  let v: SchemaBase
  let vu: SchemaBase

  return setPrototypeOf<ZoudNullable>()(prototype)({
    name: nullableName,
    [_nullable]: true,
    [_optional]: () => {
      v ??= unwrapGetter(arg)
      return unwrapGetter(v[_optional]) ?? false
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
  })
}
