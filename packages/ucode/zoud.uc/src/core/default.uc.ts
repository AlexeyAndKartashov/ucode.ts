import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { invalidSchemaMsg, isSchema } from './utils/isSchema.uc.ts'
import { _check, _ctx, _default, _parse, _schema, _type } from './utils/symbols.uc.ts'
import { type MaybeGetter } from './utils/unwrapGetter.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './validator.uc.ts'
import type { Infer } from './validator.uc.ts'

const defaultName = 'default'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [defaultName]: ZoudDefault
  }
}

export interface ZoudDefault<V extends SchemaBase = SchemaBase> extends SchemaBase<Infer<V>> {
  name: typeof defaultName
  [_schema]: V

  unwrap<Self extends ZoudDefault>(this: Self): V
}

let prototype: SchemaProto<ZoudDefault>

export function defaultFactory<V extends SchemaBase>(schema: V, val: MaybeGetter<Infer<V>>): V
export function defaultFactory(schema: SchemaBase, val: unknown): SchemaBase {
  assert(isSchema(schema), invalidSchemaMsg(defaultName))

  prototype ??= setPrototypeOf<SchemaProto<ZoudDefault>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudDefault>(this)
      ctx.takeFrom(this[_schema][_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return this[_schema]
    },
  })

  return setPrototypeOf<ZoudDefault>()(prototype)({
    name: defaultName,
    [_schema]: schema,
    [_default]: val,
  })
}
