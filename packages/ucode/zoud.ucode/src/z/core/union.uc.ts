/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { allocArray, assertIs, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type MaybeGetter, getterGet } from '../utils/getter.uc.ts'
import {
  type InferIn,
  type InferOut,
  type IsAnyOptIn,
  type IsAnyOptInExact,
  type IsAnyOptOut,
  type SchemaLiteralValues,
  type ZoudCore,
  ZoudCoreProto,
} from './core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'
import { type Issue, createIssue } from './utils/issue.uc.ts'
import {
  _check,
  _crossClonesState,
  _default,
  _getSchema,
  _hasChecks,
  _in,
  _nullable,
  _optin,
  _optinExact,
  _optout,
  _out,
  _parse,
  _prefault,
  _propValues,
  _values,
} from './utils/symbols.uc.ts'

export const unionName = 'union'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [unionName]: ZoudUnion
  }
  interface ZoudIssues {
    UNION_INVALID: {
      errors: Issue[][]
      discriminator?: string
    }
  }
}

export type UnionArg = ReadonlyArray<ZoudCore>

export type InferUnionOut<T extends ZoudCore> = T extends unknown ? InferOut<T> : never
export type InferUnionIn<T extends ZoudCore> = T extends unknown ? InferIn<T> : never

export interface ZoudUnion<T extends UnionArg = UnionArg> extends ZoudCore<InferUnionOut<T[number]>, InferUnionIn<T[number]>> {
  readonly name: typeof unionName
  readonly options: T

  [_optin]: MaybeGetter<IsAnyOptIn<T[number]>>
  [_optout]: MaybeGetter<IsAnyOptOut<T[number]>>
  [_optinExact]: MaybeGetter<IsAnyOptIn<T[number]> extends true ? false : IsAnyOptInExact<T[number]>>
}

export function getUnionProto() {
  return partialPrototypeOf<ZoudUnion>()(ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optin | typeof _optout | typeof _optinExact>)({
    [_values]() {
      assertIs<ZoudUnion>(this)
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

    [_optin]() {
      assertIs<ZoudUnion>(this)

      let res = false
      for (const opt of this.options) {
        if (getterGet(opt[_optin], opt)) {
          res = true
          break
        }
      }

      this[_optin] = res as true
      return res as true
    },

    [_optout]() {
      assertIs<ZoudUnion>(this)

      let res = false
      for (const opt of this.options) {
        if (getterGet(opt[_optout], opt)) {
          res = true
          break
        }
      }

      this[_optout] = res as true
      return this[_optout]
    },

    [_optinExact]() {
      assertIs<ZoudUnion>(this)

      if (getterGet(this[_optin], this)) {
        this[_optinExact] = false
        return false
      }

      let res = false
      for (const opt of this.options) {
        if (getterGet(opt[_optinExact], opt)) {
          res = true
          break
        }
      }

      this[_optinExact] = res as false
      return this[_optinExact] as false
    },

    [_check](ctx, failFast, depth) {
      const { value } = ctx

      const errors = allocArray<Issue[]>(length(this.options))

      let idx = -1
      for (const schema of this.options) {
        idx++

        const res = schema[_parse](value, failFast, depth)
        if (res.success) {
          ctx.value = res.value
          return
        } else {
          errors[idx] = res.issues
        }
      }

      ctx.addIssue(createIssue('UNION_INVALID', { input: value, errors }))
    },
  })
}

let prototype: ReturnType<typeof getUnionProto>

export function union<const O extends UnionArg>(options: O): ZoudUnion<O>
/* @__NO_SIDE_EFFECTS__ */
export function union(options: UnionArg): ZoudUnion {
  let idx = -1
  for (const schema of options) {
    idx++
    assert(isZoudType(schema), invalidZoudTypeMsg(unionName, idx))
  }

  prototype ??= getUnionProto()

  return setPrototypeOf<ZoudUnion>()(prototype)({
    name: unionName,
    options,
  })
}
