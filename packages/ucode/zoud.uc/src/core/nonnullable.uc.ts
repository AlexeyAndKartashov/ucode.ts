import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { nonNullishName } from './nonnullish.uc.ts'
import { nonOptionalName } from './nonoptional.uc.ts'
import { nullableName } from './nullable.uc.ts'
import { nullishName } from './nullish.uc.ts'
import { optionalName } from './optional.uc.ts'
import { invalidSchemaMsg, isSchema } from './utils/isSchema.uc.ts'
import { _check, _default, _getDefault, _getPrefault, _nullable, _optional, _parse, _prefault, _schema, _type } from './utils/symbols.uc.ts'
import { type Getter, type UnwrapGetter, unwrapGetter } from './utils/unwrapGetter.uc.ts'
import {
  type Infer,
  type KnownSchema,
  type NullablesOptionalsValidatorsName,
  type SchemaBase,
  SchemaBaseProto,
  type SchemaProto,
} from './validator.uc.ts'

export const nonNullableName = 'nonnullable'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [nonNullableName]: ZoudNonNullable
  }
}

// interface Container<S extends SchemaBase> {

// }

export interface ZoudNonNullable<A extends SchemaBase = SchemaBase> extends _ZoudNonNullable<UnwrapGetter<A>> {}
interface _ZoudNonNullable<
  V extends SchemaBase,
  VU extends SchemaBase = V extends { name: NullablesOptionalsValidatorsName; [_schema]: SchemaBase } ? V[typeof _schema] : V,
> extends SchemaBase<Exclude<Infer<V>, null>> {
  name: typeof nonNullableName
  [_nullable]: false
  // [_optional]: Getter<UnwrapGetter<V[typeof _optional]>>
  [_optional]: V[typeof _optional]
  [_schema]: Getter<VU>

  unwrap<Self extends ZoudNonNullable>(this: Self): VU
}

type Proto = Omit<SchemaProto<ZoudNonNullable>, typeof _schema>

let prototype: Proto

export function nonnullable<const V extends SchemaBase>(schema: V): ZoudNonNullable<V>
export function nonnullable(schema: SchemaBase): ZoudNonNullable {
  assert(isSchema(schema), invalidSchemaMsg(nonNullableName))

  prototype ??= setPrototypeOf<Proto>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudNonNullable>(this)
      ctx.takeFrom(unwrapGetter(this[_schema])[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return unwrapGetter(this[_schema])
    },
  })

  let s: SchemaBase
  let inner: SchemaBase

  return setPrototypeOf<ZoudNonNullable>()(prototype)({
    name: nonNullableName,
    [_nullable]: false,
    [_optional]() {
      // this[_schema]
      s ??= unwrapGetter(schema)
      return unwrapGetter(s[_optional]) ?? false
    },
    [_default]: () => {
      s ??= unwrapGetter(schema)
      return s[_getDefault]()
    },
    [_prefault]: () => {
      s ??= unwrapGetter(schema)
      return s[_getPrefault]()
    },
    [_schema]: () => {
      if (!inner) {
        s ??= unwrapGetter(schema)
        assertIs<KnownSchema>(s)

        switch (s.name) {
          case nonNullableName:
          case nonNullishName:
          case nonOptionalName:
          case nullableName:
          case nullishName:
          case optionalName:
            inner = unwrapGetter(s[_schema])
            break
          default:
            inner = s
        }
      }

      return inner
    },
  })
}
