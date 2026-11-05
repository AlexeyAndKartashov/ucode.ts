import type { MaybeArray, TLiteral } from '@ucode-ts/types'
import { assertIs, isEqual, setPrototypeOf, toArray } from 'ucode-loudash'
import { createIssue } from './core/utils/issue.uc.ts'
import { _check, _nullable, _type } from './core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

export const literalName = 'literal'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [literalName]: ZoudLiteral
  }
  interface ZoudIssueData {
    LITERAL_INVALID: {
      values: ZoudLiteral['values']
    }
  }
}

export type LiteralArg = MaybeArray<TLiteral>
export type UnwrapLiteralArg<A extends LiteralArg> =
  A extends TLiteral ? A
  : A extends ReadonlyArray<TLiteral> ? A[number]
  : never

export interface ZoudLiteral<A extends LiteralArg = LiteralArg> extends SchemaBase<UnwrapLiteralArg<A>> {
  name: typeof literalName
  values: ReadonlyArray<UnwrapLiteralArg<A>>
}

let prototype: SchemaProto<ZoudLiteral>

export function literal<const A extends LiteralArg>(values: A): ZoudLiteral<A>
export function literal(arg: MaybeArray<TLiteral>): ZoudLiteral {
  prototype ??= setPrototypeOf<SchemaProto<ZoudLiteral>>()(SchemaBaseProto)({
    [_type]: null,

    [_check](ctx) {
      assertIs<ZoudLiteral>(this)
      const { value } = ctx

      const { values } = this
      for (const val of values) {
        if (isEqual(value, val)) return
      }

      ctx.addIssue(
        createIssue('LITERAL_INVALID', {
          input: value,
          values: this[_nullable] ? [...values, null] : values,
        }),
      )
    },

    // [_extends](other) {
    //   assertIs<ZoudLiteral>(this)

    //   if (other.name === literalName || other.name === enumName) {
    //     if (length(this.values) > length(other.values)) {
    //       return false
    //     }

    //     for (const val of this.values) {
    //       if (!includes(other.values, val)) {
    //         return false
    //       }
    //     }
    //   } else {
    //     for (const val of this.values) {
    //       switch (true) {
    //         case isString(val):
    //           if (other.name !== stringName) return false
    //           break

    //         case isBoolean(val):
    //           if (other.name !== booleanName) return false
    //           break

    //         case isNumber(val):
    //           // todo: int/uint/etc
    //           if (other.name !== numberName) return false
    //           break

    //         case val === null:
    //           if (!unwrapFactory(other[_nullable])) return false
    //           break

    //         default:
    //           assertNever(val)
    //       }
    //     }
    //   }

    //   return true
    // },
  })

  const valuesMaybeNullable = uniq(toArray(arg))
  const values = filter(valuesMaybeNullable, (val) => val !== null)

  return setPrototypeOf<ZoudLiteral>()(prototype)({
    name: literalName,
    values,
    [_nullable]: length(valuesMaybeNullable) !== length(values),
  })
}
