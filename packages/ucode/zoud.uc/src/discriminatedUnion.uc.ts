import type { NonEmptyArray } from '@ucode-ts/types'
import { assertIs, isPlainObject, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from './core/utils/issue.uc.ts'
import { _check, _parse, _type } from './core/utils/symbols.uc.ts'
import type { UnwrapGetter } from './core/utils/unwrapGetter.uc.ts'
import { type Infer, type Schema, type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'
import type { ZoudObject } from './objects/object.uc.ts'
import { unwrapSchemaFactory } from './z.uc.ts'

export const discriminatedUnionName = 'discriminatedUnion'
const _disc: unique symbol = Symbol('disc')

declare module 'zoud.uc' {
  interface ZoudValidators {
    [discriminatedUnionName]: ZoudDiscriminatedUnion
  }
}

export type DiscriminatedUnionArg = NonEmptyArray<Schema<ZoudObject>, true>
export type DiscriminatedUnionArgDisc = string

export interface ZoudDiscriminatedUnion<
  V extends DiscriminatedUnionArg = DiscriminatedUnionArg,
  Disc extends DiscriminatedUnionArgDisc = DiscriminatedUnionArgDisc,
> extends SchemaBase<Infer<V[number]>> {
  name: typeof discriminatedUnionName
  options: V
  [_disc]: Disc
}

export function getDiscriminatedOption<
  const DU extends ZoudDiscriminatedUnion,
  const Disc extends DU[typeof _disc],
  const Value extends Infer<DU>[Disc],
>(discUnion: DU, value: Value): UnwrapGetter<DU['options'][number]> | null
export function getDiscriminatedOption(discUnion: ZoudDiscriminatedUnion, value: string): SchemaBase | null {
  const disc = discUnion[_disc]

  let idx = -1
  for (const opt of discUnion.options) {
    idx++
    const schema = unwrapSchemaFactory(opt, discriminatedUnionName, 'options', idx)
    // if (schema.name !== 'object') continue

    const propSchema = unwrapSchemaFactory(schema.shape[disc], schema.name, 'shape', disc)
    if (!propSchema) continue

    if (propSchema.validate(value)) return schema
  }

  return null
}

let prototype: SchemaProto<ZoudDiscriminatedUnion>

export function discriminatedUnion<const Disc extends DiscriminatedUnionArgDisc, const V extends DiscriminatedUnionArg>(
  disc: Disc,
  options: V,
): ZoudDiscriminatedUnion<V, Disc>
export function discriminatedUnion(disc: DiscriminatedUnionArgDisc, options: DiscriminatedUnionArg): ZoudDiscriminatedUnion {
  prototype ??= setPrototypeOf<SchemaProto<ZoudDiscriminatedUnion>>()(SchemaBaseProto)({
    [_type]: null as unknown as Infer<DiscriminatedUnionArg[number]>,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudDiscriminatedUnion>(this)
      const { value } = ctx

      if (!isPlainObject(value)) {
        ctx.addIssue(createIssue('OBJECT_INVALID', { input: value }))
      } else {
        const { [_disc]: discriminator } = this

        if (!exists(value, discriminator)) {
          ctx.addIssue(createIssue('UNION_INVALID', { input: value, errors: [], discriminator }))
        } else {
          const opt = getDiscriminatedOption(
            this,
            // @ts-expect-error
            input[discriminator],
          )

          if (!opt) {
            ctx.addIssue(createIssue('UNION_INVALID', { input: value, errors: [], discriminator }))
          } else {
            ctx.takeFrom(opt[_parse](value, failFast, depth))
          }
        }
      }
    },
  })

  return setPrototypeOf<ZoudDiscriminatedUnion>()(prototype)({
    name: discriminatedUnionName,
    options,
    [_disc]: disc,
  })
}
