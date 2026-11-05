import { assertIs, setPrototypeOf } from 'ucode-loudash'
import { ensureSchema } from './core/utils/isSchema.uc.ts'
import { _check, _parse, _schema, _type } from './core/utils/symbols.uc.ts'
import { type UnwrapGetter, unwrapGetter } from './core/utils/unwrapGetter.uc.ts'
import { type Infer, type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

const lazyName = 'lazy'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [lazyName]: ZoudLazy
  }
}

export type ZoudLazyArg = () => SchemaBase
export type InferLazy<A extends ZoudLazyArg> = A extends () => infer S ? Infer<S> : never

export interface ZoudLazy<S extends ZoudLazyArg = ZoudLazyArg> extends SchemaBase<InferLazy<S>> {
  name: typeof lazyName
  [_schema]: S

  unwrap<Self extends ZoudLazy>(this: Self): UnwrapGetter<S>
}

type LazyProto = Omit<SchemaProto<ZoudLazy>, typeof _schema>

let prototype: LazyProto

export function lazy<V extends ZoudLazyArg>(arg: V): ZoudLazy<V>
export function lazy(arg: ZoudLazyArg): ZoudLazy {
  prototype ??= setPrototypeOf<LazyProto>()(SchemaBaseProto)({
    [_type]: null as unknown as InferLazy<ZoudLazyArg>,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudLazy>(this)
      ctx.takeFrom(ensureSchema(unwrapGetter(this[_schema]), lazyName)[_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return unwrapGetter(this[_schema])
    },
  })

  return setPrototypeOf<ZoudLazy>()(prototype)({
    name: lazyName,
    [_schema]: arg,
  })
}
