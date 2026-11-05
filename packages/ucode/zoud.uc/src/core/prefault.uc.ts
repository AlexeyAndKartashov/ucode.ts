import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { ensureSchema } from './utils/isSchema.uc.ts'
import { _check, _ctx, _parse, _prefault, _schema, _type } from './utils/symbols.uc.ts'
import { type MaybeGetter, type UnwrapGetter, unwrapGetter } from './utils/unwrapGetter.uc.ts'
import { type Schema, type SchemaBase, SchemaBaseProto, type SchemaProto } from './validator.uc.ts'
import type { Infer } from './validator.uc.ts'

const prefaultName = 'prefault'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [prefaultName]: ZoudPrefault
  }
}

export interface ZoudPrefault<V extends Schema = Schema> extends SchemaBase<Infer<V>> {
  name: typeof prefaultName
  [_schema]: V

  unwrap<Self extends ZoudPrefault>(this: Self): UnwrapGetter<V>
}

let prototype: SchemaProto<ZoudPrefault>

export function prefault<V extends Schema>(schema: V, val: MaybeGetter<Infer<V>>): V
export function prefault(schema: Schema, val: unknown): SchemaBase {
  prototype ??= setPrototypeOf<SchemaProto<ZoudPrefault>>()(SchemaBaseProto)({
    [_type]: null as unknown as Infer<Schema>,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudPrefault>(this)
      ctx.takeFrom(ensureSchema(this[_schema], prefaultName)[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return unwrapGetter(this[_schema])
    },
  })

  return setPrototypeOf<ZoudPrefault>()(prototype)({
    name: prefaultName,
    [_schema]: schema,
    [_prefault]: val,
  })
}
