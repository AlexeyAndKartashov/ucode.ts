import { assertIs, assign, isFunction, setPrototypeOf } from 'ucode-loudash'
import { createCheck } from './check.uc.ts'
import { createCtx } from './utils/context.uc.ts'
import { invalidSchemaMsg, isSchema } from './utils/isSchema.uc.ts'
import { _check, _ctx, _parse, _schema, _type } from './utils/symbols.uc.ts'
import type { MaybeGetter } from './utils/unwrapGetter.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './validator.uc.ts'
import type { Infer } from './validator.uc.ts'

export const catchName = 'catch'
export const _value: unique symbol = Symbol('value')

declare module 'zoud.uc' {
  interface ZoudValidators {
    [catchName]: ZoudCatch
  }
}

export interface ZoudCatch<V extends SchemaBase = SchemaBase> extends SchemaBase<Infer<V>> {
  name: typeof catchName
  [_schema]: V
  [_value]: MaybeGetter<Infer<V>>

  unwrap<Self extends ZoudCatch>(this: Self): V
}

let prototype: SchemaProto<ZoudCatch>

function catchFactoryFn<V extends SchemaBase>(schema: V, val: MaybeGetter<Infer<V>>): V
function catchFactoryFn(schema: SchemaBase, val: unknown): SchemaBase {
  assert(isSchema(schema), invalidSchemaMsg(catchName))

  prototype ??= setPrototypeOf<SchemaProto<ZoudCatch>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudCatch>(this)
      ctx.takeFrom(this[_schema][_parse](ctx.value, failFast, depth))
    },

    unwrap() {
      return this[_schema]
    },
  })

  return setPrototypeOf<ZoudCatch>()(prototype)({
    name: catchName,
    [_schema]: schema,
    [_value]: val,
  }).check(
    createCheck((ctx) => {
      if (!!length(ctx.issues)) {
        ctx.value = isFunction(val) ? val(ctx) : val
        ctx.aborted = false
        assign(ctx[_ctx], createCtx(ctx.value))
      }
    }, true),
  )
}

export const catchFactory: typeof catchFactoryFn = catchFactoryFn
