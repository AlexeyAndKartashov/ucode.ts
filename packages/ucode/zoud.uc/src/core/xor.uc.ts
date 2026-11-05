import { assertIs, preallocArray, setPrototypeOf } from 'ucode-loudash'
import { unwrapSchemaFactory } from '../z.uc.ts'
import { type Issue, createIssue } from './utils/issue.uc.ts'
import { _check, _parse, _type } from './utils/symbols.uc.ts'
import { type Infer, type Schema, type SchemaBase, SchemaBaseProto, type SchemaProto } from './validator.uc.ts'

export const xorName = 'xor'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [xorName]: ZoudXor
  }
  interface ZoudIssueData {
    XOR_INVALID:
      | {
          errors: Issue[][]
          matches?: null | undefined
        }
      | {
          errors?: null | undefined
          matches: number[]
        }
  }
}

export type XorArg = ReadonlyArray<Schema<SchemaBase>>

export interface ZoudXor<V extends XorArg = XorArg> extends SchemaBase<Infer<V[number]>> {
  name: typeof xorName
  options: V
}

let prototype: SchemaProto<ZoudXor>

export function xor<const V extends XorArg>(options: V): ZoudXor<V>
export function xor(options: XorArg): ZoudXor {
  prototype ??= setPrototypeOf<SchemaProto<ZoudXor>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx, failFast, depth) {
      assertIs<ZoudXor>(this)

      const { value } = ctx
      let newValue: unknown = null
      const errors = preallocArray<Issue[]>(length(this.options))
      const matches: number[] = []

      let idx = -1
      for (const opt of this.options) {
        idx++

        const res = unwrapSchemaFactory(opt, xorName, idx)[_parse](value, failFast, depth)
        if (res.success) {
          newValue = res.value
          push(matches, idx)
          if (failFast && length(matches) > 1) break
        } else {
          errors[idx] = res.issues
        }
      }

      const matchesCount = length(matches)
      if (matchesCount === 1) {
        ctx.value = newValue
      } else if (!matchesCount) {
        ctx.addIssue(createIssue('XOR_INVALID', { input: value, errors }))
      } else {
        ctx.addIssue(createIssue('XOR_INVALID', { input: value, matches }))
      }
    },

    // [_extends](other) {
    //   assertIs<ZoudXor>(this)

    //   for (const opt of this.options) {
    //     if (!unwrapFactory(opt).isExtends(other)) return false
    //   }
    //   return true
    // },
  })

  return setPrototypeOf<ZoudXor>()(prototype)({
    name: xorName,
    options,
  })
}
