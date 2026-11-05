import { assertIs, preallocArray, setPrototypeOf } from 'ucode-loudash'
import { unwrapSchemaFactory } from '../z.uc.ts'
import { type Issue, createIssue } from './utils/issue.uc.ts'
import { _check, _parse, _type } from './utils/symbols.uc.ts'
import { type Infer, type Schema, type SchemaBase, SchemaBaseProto, type SchemaProto } from './validator.uc.ts'

export const unionName = 'union'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [unionName]: ZoudUnion
  }
  interface ZoudIssueData {
    UNION_INVALID: {
      errors: Issue[][]
      discriminator?: string
    }
  }
}

export type UnionArg = ReadonlyArray<Schema>

export interface ZoudUnion<V extends UnionArg = UnionArg> extends SchemaBase<Infer<V[number]>> {
  name: typeof unionName
  options: V
}

let prototype: SchemaProto<ZoudUnion>

export function union<const V extends UnionArg>(options: V): ZoudUnion<V>
export function union(options: UnionArg): ZoudUnion {
  prototype ??= setPrototypeOf<SchemaProto<ZoudUnion>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudUnion>(this)
      const { value } = ctx

      const errors = preallocArray<Issue[]>(length(this.options))

      let idx = -1
      for (const opt of this.options) {
        idx++

        const res = unwrapSchemaFactory(opt, unionName, idx)[_parse](value, failFast, depth)
        if (res.success) {
          ctx.value = res.value
          return
        } else {
          errors[idx] = res.issues
        }
      }

      ctx.addIssue(createIssue('UNION_INVALID', { input: value, errors }))
    },

    // [_extends](other) {
    //   assertIs<ZoudUnion>(this)

    //   for (const opt of this.options) {
    //     if (!unwrapFactory(opt).isExtends(other)) return false
    //   }
    //   return true
    // },
  })

  return setPrototypeOf<ZoudUnion>()(prototype)({
    name: unionName,
    options,
  })
}
