/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybeArray, TLiteral, Writeable } from 'loudash.ucode/types'
import { assertIs, includes, isEqual, partialPrototypeOf, setPrototypeOf, toArray } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _crossClonesState, _nullable, _out, _values, createIssue } from './core/core.uc.ts'

export const literalName = 'literal'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [literalName]: ZoudLiteral
  }
  interface ZoudIssues {
    LITERAL_INVALID: {
      values: ZoudLiteral['values']
    }
  }
}

export type LiteralArg = MaybeArray<TLiteral>
export type InferLiteralArg<A extends LiteralArg> =
  A extends TLiteral ? A
  : A extends ReadonlyArray<TLiteral> ? A[number]
  : never

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ZoudLiteral<T extends LiteralArg = LiteralArg> extends _ZoudLiteral<T> {}
export interface _ZoudLiteral<T extends LiteralArg, L extends TLiteral = InferLiteralArg<T>> extends ZoudCore<L, L> {
  readonly name: typeof literalName

  readonly values: ReadonlyArray<InferLiteralArg<T>>
  [_nullable]: null extends InferLiteralArg<T> ? true : false
}

let prototype: ReturnType<typeof getLiteralProto>

function getLiteralProto() {
  return partialPrototypeOf<ZoudLiteral>()(ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _nullable>)({
    [_values]() {
      assertIs<ZoudLiteral>(this)
      return this.values as Writeable<typeof this.values>
    },

    [_check](ctx) {
      const { value } = ctx

      const { values } = this
      for (const val of values) {
        if (isEqual(value, val)) return
      }

      ctx.addIssue(
        createIssue('LITERAL_INVALID', {
          input: value,
          // values: this[_nullable] ? [...values, null] : values,
          values,
        }),
      )
    },
  })
}

export function literal<const S extends LiteralArg>(values: S): ZoudLiteral<Writeable<S>>
/* @__NO_SIDE_EFFECTS__ */
export function literal(arg: MaybeArray<TLiteral>): ZoudLiteral {
  prototype ??= getLiteralProto()

  const values = uniq(toArray(arg))

  return setPrototypeOf<ZoudLiteral>()(prototype)({
    name: literalName,
    values,
    [_nullable]: includes(values, null) as true,
  })
}
