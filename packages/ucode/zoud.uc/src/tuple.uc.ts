import type { Assign, IsEqual } from '@ucode-ts/types'
import { assertType, isArray, preallocArray } from 'ucode-loudash'
import { type Issue, createIssue } from './core/issue.uc.ts'
import { concatIssuePaths } from './core/issue.uc.ts'
import { type ZoudNullish, nullish } from './core/nullish.uc.ts'
import { _check, _issues, _rest, _type, _validators } from './core/symbols.uc.ts'
import { unwrapFactory } from './core/utils.uc.ts'
import { type Infer, type Validator, type ValidatorArg, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const tupleName = 'tuple'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [tupleName]: ZoudTuple
  }
  interface ZoudIssueData {
    TUPLE_INVALID: null
    TUPLE_INVALID_REDUDANT_ITEMS: {
      indexes: ReadonlyArray<number>
    }
  }
}

export type TupleArg = ValidatorArg[]
export type TupleArgRest = ValidatorArg | null

// prettier-ignore
export type ZoudTuple<V extends TupleArg = TupleArg, R extends TupleArgRest = TupleArgRest> = Validator<
  InferTupleVariadic<V, R>,
  {
    name: typeof tupleName,
    [_validators]: V
    [_rest]: R

    partial<
      Self extends ZoudTuple,
      V extends TupleArg = Self[typeof _validators],
      NewV extends TupleArg = { [K in keyof V]: ZoudNullish<V[K]> },
    >(this: Self): Omit<
      Assign<Self, {
        [_type]: InferTupleVariadic<NewV, Self[typeof _rest]>
        [_validators]: NewV
      }>,
      'partial'
    >
  }
>

// prettier-ignore
type InferTupleVariadic<V extends TupleArg, R extends TupleArgRest> =
  IsEqual<R, TupleArgRest> extends true
    ? InferTuple<V>
    : [...InferTuple<V>, ...Infer<R>[]]

type InferTuple<V extends TupleArg> = { [K in keyof V]: Infer<V[K]> }

const TupleProto: ValidatorImpl<ZoudTuple> = {
  name: tupleName,
  [_type]: null as unknown as [],
  [_validators]: null as unknown as TupleArg,
  [_rest]: null as unknown as TupleArgRest,

  [_issues](arg, failFast) {
    assertType<ZoudTuple>(this)

    if (!isArray(arg)) return [createIssue('TUPLE_INVALID')]

    const issues: Issue[] = []

    let idx = -1
    for (const validator of this[_validators]) {
      idx++
      const item = arg[idx] ?? null

      const itemIssues = unwrapFactory(validator)[_check](item, failFast)
      for (const itemIssue of itemIssues) {
        itemIssue.path = concatIssuePaths([idx], itemIssue.path)
        push(issues, itemIssue)
        if (failFast) return issues
      }
    }

    const restItems = slice(arg, length(this[_validators]))
    const restItemsLen = length(restItems)

    if (!this[_rest] && restItemsLen) {
      const indexes = preallocArray<number>(restItemsLen)

      const itemsLen = length(arg)
      while (++idx < itemsLen) push(indexes, idx)

      push(issues, createIssue('TUPLE_INVALID_REDUDANT_ITEMS', { indexes }))
      if (failFast) return issues
    } else if (this[_rest]) {
      for (const item of restItems) {
        idx++

        const itemIssues = unwrapFactory(this[_rest])[_check](item, failFast)
        for (const itemIssue of itemIssues) {
          itemIssue.path = concatIssuePaths([idx], itemIssue.path)
          push(issues, itemIssue)
          if (failFast) return issues
        }
      }
    }

    return issues
  },

  partial() {
    return {
      ...this,
      [_validators]: map(this[_validators], nullish),
    } as any
  },
}

export function tuple<const V extends TupleArg, const R extends TupleArgRest>(
  validators: V,
  rest?: R | undefined,
): Readonly<ZoudTuple<V, R>>
export function tuple(validators: TupleArg, rest?: ValidatorArg): ZoudTuple {
  return {
    ...ValidatorProto,
    ...TupleProto,
    [_validators]: validators,
    [_rest]: rest ?? null,
  }
}
