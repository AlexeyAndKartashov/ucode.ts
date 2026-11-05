import type { ZoudCustomCode } from 'zoud.uc'
import { setPrototypeOf } from 'ucode-loudash'
import { _check, _parse, _schema, _type } from './core/utils/symbols.uc.ts'
import { type Infer, type Schema, type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'
import { createIssue } from './z.uc.ts'

const customName = 'custom'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [customName]: ZoudCustom
  }
  // todo
  interface ZoudCustomCode {}
}

export interface ZoudCustom<V = unknown> extends SchemaBase<V> {
  name: typeof customName
}

let prototype: SchemaProto<ZoudCustom>

export function custom<T>(
  fn?: ((value: unknown) => value is T) | null | undefined,
  code?: keyof ZoudCustomCode | null | undefined,
): ZoudCustom<T>
export function custom<T>(
  fn?: ((value: unknown) => boolean) | null | undefined,
  code?: keyof ZoudCustomCode | null | undefined,
): ZoudCustom<T>
export function custom(fn?: ((value: unknown) => unknown) | null | undefined, code?: keyof ZoudCustomCode | null | undefined): ZoudCustom {
  prototype ??= setPrototypeOf<SchemaProto<ZoudCustom>>()(SchemaBaseProto)({
    [_type]: null as unknown as Readonly<Infer<Schema>>,

    [_check](ctx) {
      !fn || fn(ctx.value) || ctx.addIssue(createIssue(code || 'CUSTOM', { input: ctx.value }))
    },
  })

  return setPrototypeOf<ZoudCustom>()(prototype)({ name: customName })
}
