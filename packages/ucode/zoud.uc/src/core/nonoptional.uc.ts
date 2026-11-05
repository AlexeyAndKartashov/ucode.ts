import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { nonNullableName } from './nonnullable.uc.ts'
import { nonNullishName } from './nonnullish.uc.ts'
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

export const nonOptionalName = 'nonoptional'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nonOptionalName]: ZoudNonOptional
  }
}

export interface ZoudNonOptional<A extends Schema = Schema> extends _ZoudNonOptional<UnwrapGetter<A>> {}
interface _ZoudNonOptional<
  V extends SchemaBase,
  VU extends SchemaBase = V extends { name: NullablesOptionalsValidatorsName; [_schema]: Schema } ? V[typeof _schema] : V,
> extends SchemaBase<Exclude<Infer<V>, undefined>> {
  name: typeof nonOptionalName
  [_optional]: false
  [_nullable]: V[typeof _nullable]
  [_schema]: Schema<VU>

  unwrap<Self extends ZoudNonOptional>(this: Self): VU
}

let prototype: SchemaProto<ZoudNonOptional>

export function nonoptional<const V extends Schema>(arg: V): ZoudNonOptional<V>
export function nonoptional(arg: Schema): ZoudNonOptional {
  prototype ??= setPrototypeOf<SchemaProto<ZoudNonOptional>>()(SchemaBaseProto)({
    [_type]: null,
    [_check](ctx, failFast, depth) {
      assertIs<ZoudNonOptional>(this)
      ctx.takeFrom(ensureSchema(this[_schema], nonOptionalName)[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return unwrapGetter(this[_schema])
    },
  })

  let v: SchemaBase
  let vu: SchemaBase

  return setPrototypeOf<ZoudNonOptional>()(prototype)({
    name: nonOptionalName,
    [_optional]: false,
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
  })
}
