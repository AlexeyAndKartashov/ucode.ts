import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { ensureSchema } from './core/utils/isSchema.uc.ts'
import { _check, _parse, _schema, _type } from './core/utils/symbols.uc.ts'
import { type UnwrapGetter, unwrapGetter } from './core/utils/unwrapGetter.uc.ts'
import { type Infer, type Schema, type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

const readonlyName = 'readonly'
const _readonly: unique symbol = Symbol('readonly')

declare module 'zoud.uc' {
  interface ZoudValidators {
    [readonlyName]: ZoudReadonly
  }
}

export interface ZoudReadonly<V extends Schema = Schema> extends SchemaBase<Readonly<Infer<V>>> {
  name: typeof readonlyName
  [_readonly]: true
  [_schema]: V

  unwrap<Self extends ZoudReadonly>(this: Self): UnwrapGetter<V>
}

let prototype: SchemaProto<ZoudReadonly>

export function readonly<V extends Schema>(arg: V): ZoudReadonly<V>
export function readonly(arg: Schema): ZoudReadonly {
  prototype ??= setPrototypeOf<SchemaProto<ZoudReadonly>>()(SchemaBaseProto)({
    [_type]: null as unknown as Readonly<Infer<Schema>>,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudReadonly>(this)
      ctx.takeFrom(ensureSchema(this[_schema], readonlyName)[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return unwrapGetter(this[_schema])
    },
  })

  return setPrototypeOf<ZoudReadonly>()(prototype)({
    name: readonlyName,
    [_readonly]: true,
    [_schema]: arg,
  })
}
