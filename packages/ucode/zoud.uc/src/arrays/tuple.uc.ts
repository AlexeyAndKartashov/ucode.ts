import type { IsEqual } from '@ucode-ts/types'
import { assertIs, isArray, preallocArray, setPrototypeOf } from 'ucode-loudash'
import { type ZoudNullish, nullish } from '../core/nullish.uc.ts'
import { UNDEFINED } from '../core/utils/consts.uc.ts'
import { invalidSchemaMsg, isSchema } from '../core/utils/isSchema.uc.ts'
import { type Issue, createIssue, prefixIssuesPath } from '../core/utils/issue.uc.ts'
import { _check, _hasChecks, _parse, _type } from '../core/utils/symbols.uc.ts'
import { type Infer, type SchemaBase, SchemaBaseProto, type SchemaProto } from '../core/validator.uc.ts'

export const tupleName = 'tuple'
export const _tuple: unique symbol = Symbol('tuple')
export const _rest: unique symbol = Symbol('rest')

declare module 'zoud.uc' {
  interface ZoudValidators {
    [tupleName]: ZoudTuple
  }
  interface ZoudIssueData {
    TUPLE_INVALID: null
    TUPLE_INVALID_REDUDANT_ITEM: null
  }
}

export type TupleArg = SchemaBase[]
export type TupleArgRest = SchemaBase | null

// prettier-ignore
export type InferTupleVariadic<V extends TupleArg, R extends TupleArgRest> =
  IsEqual<R, TupleArgRest> extends true
    ? InferTuple<V>
    : [...InferTuple<V>, ...Infer<R>[]]

type InferTuple<V extends TupleArg> = { [K in keyof V]: Infer<V[K]> }

// prettier-ignore
export interface ZoudTuple<V extends TupleArg = TupleArg, R extends TupleArgRest = TupleArgRest> extends SchemaBase<InferTupleVariadic<V, R>> {
  name: typeof tupleName,
  [_tuple]: V
  [_rest]: R

  rest<Self extends ZoudTuple>(this: Self, rest: TupleArgRest): ZoudTuple<Self[typeof _tuple], R>

  partial<Self extends ZoudTuple>(this: Self): ZoudTuple<TupleNullish<Self[typeof _tuple]>, Self[typeof _rest]>
}

type TupleNullish<T extends TupleArg> = { [K in keyof T]: ZoudNullish<T[K]> }

let prototype: SchemaProto<ZoudTuple>

export function tuple<const V extends TupleArg, const R extends TupleArgRest>(schemas: V, rest?: R | undefined): ZoudTuple<V, R>
export function tuple(schemas: TupleArg, rest?: TupleArgRest): ZoudTuple {
  for (const schema of schemas) {
    assert(isSchema(schema), invalidSchemaMsg(tupleName, 'tuple'))
  }

  if (rest) {
    assert(isSchema(rest), invalidSchemaMsg(tupleName, 'rest'))
  }

  prototype ??= setPrototypeOf<SchemaProto<ZoudTuple>>()(SchemaBaseProto)({
    [_type]: null as unknown as [],

    [_check](ctx, failFast, depth) {
      assertIs<ZoudTuple>(this)
      const { value } = ctx

      if (!isArray(value)) {
        ctx.addIssue(createIssue('TUPLE_INVALID', { input: value }))
      } else {
        const argLen = length(value)
        const newValue = failFast ? null : preallocArray(argLen)

        let idx = -1
        for (const schema of this[_tuple]) {
          idx++

          const res = schema[_parse](idx < argLen ? value[idx] : UNDEFINED, failFast, depth + 1)
          if (res.success) {
            newValue && (newValue[idx] = res.value)
          } else {
            prefixIssuesPath([idx], ...res.issues)
            ctx.addIssue(...res.issues)
            if (failFast) return
          }
        }

        const restItemsLen = argLen - length(this[_tuple])
        if (restItemsLen > 0) {
          if (!this[_rest]) {
            if (failFast) {
              ++idx
              ctx.addIssue(createIssue('TUPLE_INVALID_REDUDANT_ITEM', { input: value[idx], path: [idx] }))
            } else {
              const issues = preallocArray<Issue>(restItemsLen)

              let issueIdx = -1
              while (++idx < argLen) {
                issues[++issueIdx] = createIssue('TUPLE_INVALID_REDUDANT_ITEM', { input: value[idx], path: [idx] })
              }

              ctx.addIssue(...issues)
            }
          } else if (this[_rest]) {
            const schema = this[_rest]

            for (idx += 1; idx < argLen; idx++) {
              const res = schema[_parse](value[idx], failFast, depth + 1)
              if (res.success) {
                newValue && (newValue[idx] = res.value)
              } else {
                prefixIssuesPath([idx], ...res.issues)
                ctx.addIssue(...res.issues)
                if (failFast) return
              }
            }
          }
        }

        if (ctx.success && newValue) {
          ctx.value = newValue
        }
      }
    },

    rest(rest) {
      return tuple(this[_tuple], rest)
    },

    partial() {
      assert(!this[_hasChecks], '.partial() cannot be used on tuple schemas containing refinements')

      const t = map(this[_tuple], nullish) as TupleNullish<(typeof this)[typeof _tuple]>
      return tuple(t, this[_rest])
    },
  })

  return setPrototypeOf<ZoudTuple>()(prototype)({
    name: tupleName,
    [_tuple]: schemas,
    [_rest]: rest ?? null,
  })
}
