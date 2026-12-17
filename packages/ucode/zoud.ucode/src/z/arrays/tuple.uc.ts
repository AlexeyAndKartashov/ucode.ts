/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { allocArray, isArray, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { getterGet } from 'zoud.ucode'
import {
  type InferIn,
  type InferOut,
  type IsAllOmittableIn,
  type IsAllOmittableOut,
  UNDEFINED,
  type ZoudCore,
  ZoudCoreProto,
  _check,
  _hasChecks,
  _optin,
  _optinExact,
  _optout,
  _out,
  _parse,
  createIssue,
  prefixIssuesPath,
} from '../core/core.uc.ts'
import { type ZoudOptional, optional } from '../core/optional.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from '../core/type.uc.ts'

export const tupleName = 'tuple'
export const _items: unique symbol = Symbol('items')
export const _rest: unique symbol = Symbol('rest')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [tupleName]: ZoudTuple
  }
  interface ZoudIssues {
    TUPLE_INVALID: null
    TUPLE_INVALID_LENGTH: {
      min: number
      max: number
    }
  }
}

export type TupleArg = ReadonlyArray<ZoudCore>
export type TupleArgRest = ZoudCore | null

export type InferTupleInputType<T extends TupleArg, Rest extends ZoudCore | null> = [
  ...TupleInputTypeWithOptionals<T>,
  ...(Rest extends ZoudCore ? InferIn<Rest>[] : []),
]
type TupleInputTypeNoOptionals<T extends TupleArg> = {
  [k in keyof T]: InferIn<T[k]>
}
// prettier-ignore
type TupleInputTypeWithOptionals<T extends TupleArg> = T extends readonly [
  ...infer Prefix extends ZoudCore[],
  infer Tail extends ZoudCore,
]
  ? IsAllOmittableIn<Tail> extends true
    ? [...TupleInputTypeWithOptionals<Prefix>, InferIn<Tail>?]
    : TupleInputTypeNoOptionals<T>
  : []

export type InferTupleOutputType<T extends TupleArg, Rest extends ZoudCore | null> = [
  ...TupleOutputTypeWithOptionals<T>,
  ...(Rest extends ZoudCore ? InferOut<Rest>[] : []),
]
type TupleOutputTypeNoOptionals<T extends TupleArg> = {
  [k in keyof T]: InferOut<T[k]>
}
// prettier-ignore
type TupleOutputTypeWithOptionals<T extends TupleArg> = T extends readonly [
  ...infer Prefix extends ZoudCore[],
  infer Tail extends ZoudCore,
]
  ? IsAllOmittableOut<Tail> extends true
    ? [...TupleOutputTypeWithOptionals<Prefix>, InferOut<Tail>?]
    : TupleOutputTypeNoOptionals<T>
  : []

// prettier-ignore
export interface ZoudTuple<T extends TupleArg = TupleArg, R extends TupleArgRest = TupleArgRest> extends ZoudCore<InferTupleOutputType<T, R>, InferTupleInputType<T, R>> {
  readonly name: typeof tupleName,

  [_items]: T
  [_rest]: R

  rest<Self extends ZoudTuple, R extends TupleArgRest>(this: Self, rest: R): ZoudTuple<Self[typeof _items], R>

  partial<Self extends ZoudTuple>(this: Self): ZoudTuple<TupleOptional<Self[typeof _items]>, Self[typeof _rest]>
}

type TupleOptional<T extends TupleArg> = { -readonly [K in keyof T]: ZoudOptional<T[K]> }

function getTupleOptStart(items: ReadonlyArray<ZoudCore>, isOut: boolean) {
  for (let idx = length(items) - 1; idx >= 0; idx--) {
    const schema = items[idx]!
    // prettier-ignore
    const omittable = isOut
      ? getterGet(schema[_optout], schema) || getterGet(schema[_optinExact], schema)
      : getterGet(schema[_optin], schema) || getterGet(schema[_optinExact], schema)
    if (!omittable) return idx + 1
  }
  return 0
}

let prototype: ReturnType<typeof getTupleProto>

function getTupleProto() {
  return partialPrototypeOf<ZoudTuple>()(ZoudCoreProto)({
    [_check](ctx, failFast, depth) {
      const { value } = ctx

      if (!isArray(value)) {
        ctx.addIssue(createIssue('TUPLE_INVALID', { input: value }))
      } else {
        const items = this[_items]
        const rest = this[_rest]

        const itemsLen = length(items)
        const valLen = length(value)

        const optinStart = getTupleOptStart(items, false)

        if (!rest && valLen !== itemsLen) {
          ctx.addIssue(createIssue('TUPLE_INVALID_LENGTH', { input: value, min: optinStart, max: itemsLen }))
          if (failFast) return
        }

        const optoutStart = getTupleOptStart(items, true)
        const newValue = failFast ? null : allocArray(valLen)

        for (let idx = 0; idx < itemsLen; idx++) {
          const schema = items[idx]!
          const isPresent = idx < valLen

          if (!isPresent && idx >= optoutStart) {
            if (getterGet(schema[_optinExact], schema) || getterGet(schema[_optout], schema)) {
              break
            }
          }

          const rawVal = isPresent ? value[idx] : UNDEFINED
          const res = schema[_parse](rawVal, failFast, depth + 1)

          if (res.success) {
            if (newValue) {
              newValue[idx] = res.value === UNDEFINED ? null : res.value
            }
          } else {
            prefixIssuesPath([idx], ...res.issues)
            ctx.addIssue(...res.issues)
            if (failFast) return
          }
        }

        if (rest && valLen > itemsLen) {
          for (let idx = itemsLen; idx < valLen; idx++) {
            const res = rest[_parse](value[idx], failFast, depth + 1)
            if (res.success) {
              if (newValue) {
                newValue[idx] = res.value === UNDEFINED ? null : res.value
              }
            } else {
              ctx.addIssue(...prefixIssuesPath([idx], ...res.issues))
              if (failFast) return
            }
          }
        }

        if (ctx.success && newValue) {
          let finalLen = length(newValue)
          while (finalLen > valLen && finalLen > optoutStart) {
            const lastSchema = items[finalLen - 1]!
            if (newValue[finalLen - 1] === null && getterGet(lastSchema[_optout], lastSchema)) {
              finalLen--
            } else {
              break
            }
          }
          if (finalLen < length(newValue)) {
            splice(newValue, finalLen)
          }

          ctx.value = newValue
        }
      }
    },

    rest(rest) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return tuple(this[_items] as any, rest as any)
    },

    partial() {
      assert(!this[_hasChecks](), '.partial() cannot be used on tuple schemas containing refinements')

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return tuple(map(this[_items], optional) as any, this[_rest] as any)
    },
  })
}

function tupleSchema<T extends readonly [ZoudCore, ...ZoudCore[]]>(items: T, rest?: null | undefined): ZoudTuple<T, null>
function tupleSchema<T extends readonly [ZoudCore, ...ZoudCore[]], Rest extends ZoudCore>(items: T, rest: Rest): ZoudTuple<T, Rest>
function tupleSchema(items: []): ZoudTuple<[], null>
/* @__NO_SIDE_EFFECTS__ */
function tupleSchema(items: TupleArg, rest?: ZoudCore | null | undefined): ZoudTuple {
  for (const schema of items) {
    assert(isZoudType(schema), invalidZoudTypeMsg(tupleName, 'tuple'))
  }

  assert(!rest || isZoudType(rest), invalidZoudTypeMsg(tupleName, 'rest'))

  prototype ??= getTupleProto()

  return setPrototypeOf<ZoudTuple>()(prototype)({
    name: tupleName,
    [_items]: items,
    [_rest]: rest ?? null,
  })
}

export const tuple = tupleSchema
