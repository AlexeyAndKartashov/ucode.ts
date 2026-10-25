import type { MaybeArray, TLiteral } from '@ucode-ts/types'
import { assertType, isEqual, toArray } from 'ucode-loudash'
import { createIssue } from './core/issue.uc.ts'
import { _issues, _type } from './core/symbols.uc.ts'
import { type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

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

export type ZoudLiteral<A extends LiteralArg = LiteralArg> = _ZoudLiteral<UnwrapLiteralArg<A>>
export type _ZoudLiteral<L extends TLiteral> = Validator<
  L,
  {
    name: typeof literalName
    values: ReadonlyArray<L>
  }
>

const LiteralProto: ValidatorImpl<ZoudLiteral> = {
  name: literalName,
  [_type]: null,
  values: null as unknown as [],

  [_issues](arg) {
    assertType<ZoudLiteral>(this)

    const { values } = this
    for (const value of values) {
      if (isEqual(arg, value)) return []
    }

    return [createIssue('LITERAL_INVALID', { values })]
  },
}

export function literal<const A extends LiteralArg>(values: A): Readonly<ZoudLiteral<A>>
export function literal(values: MaybeArray<TLiteral>): ZoudLiteral {
  return {
    ...ValidatorProto,
    ...LiteralProto,
    values: uniq(toArray(values)),
  }
}
