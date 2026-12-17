/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { allocArray, assertIs, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { getterGet } from '../utils/getter.uc.ts'
import { type SchemaLiteralValues } from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { type UnionArg, type ZoudUnion, getUnionProto } from './union.uc.ts'
import { type Issue, createIssue } from './utils/issue.uc.ts'
import { _check, _crossClonesState, _out, _parse, _values } from './utils/symbols.uc.ts'

export const xorName = 'xor'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [xorName]: ZoudXor
  }
  interface ZoudIssues {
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

export type XorArg = UnionArg

export interface ZoudXor<T extends XorArg = XorArg> extends Omit<ZoudUnion<T>, 'name'> {
  readonly name: typeof xorName
}

function getXorProto() {
  return partialPrototypeOf<ZoudXor>()(getUnionProto())({
    [_values]() {
      assertIs<ZoudXor>(this)
      this[_crossClonesState] ??= {}

      if (!('values' in this[_crossClonesState])) {
        const values: SchemaLiteralValues = []

        for (const opt of this.options) {
          const vals = getterGet(opt[_values], opt)
          if (!vals) {
            this[_values] = null
            return this[_values]
          } else {
            push(values, ...vals)
          }
        }

        this[_crossClonesState].values = values
      }

      return this[_crossClonesState].values ?? null
    },

    [_check](ctx, failFast, depth) {
      const { value } = ctx
      let newValue: unknown = null
      const errors = allocArray<Issue[]>(length(this.options))
      const matches: number[] = []

      let idx = -1
      for (const schema of this.options) {
        idx++

        const res = schema[_parse](value, failFast, depth)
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
  })
}

let prototype: ReturnType<typeof getXorProto>

export function xor<const O extends XorArg>(options: O): ZoudXor<O>
/* @__NO_SIDE_EFFECTS__ */
export function xor(options: XorArg): ZoudXor {
  let idx = -1
  for (const schema of options) {
    idx++
    assert(isZoudType(schema), invalidZoudTypeMsg(xorName, idx))
  }

  prototype ??= getXorProto()

  return setPrototypeOf<ZoudXor>()(prototype)({
    name: xorName,
    options,
  })
}
