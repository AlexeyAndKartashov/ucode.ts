/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isInfinite, isNaN, isNumber, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, createIssue } from '../core/core.uc.ts'
import type {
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
} from '../core/core.uc.ts'
import { whenIsNumber } from '../utils/whens.uc.ts'

export const numberName = 'number'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [numberName]: ZoudNumber
  }
  interface ZoudIssues {
    NUMBER_INVALID: null
    NUMBER_INVALID_MULTIPLIES: {
      multiplier: number
    }
    NUMBER_INVALID_MIN: {
      min: number
      equals?: true
    }
    NUMBER_INVALID_MAX: {
      max: number
      equals?: true
    }
  }
}

export interface ZoudNumber<T extends number = number> extends ZoudCore<T, T> {
  readonly name: typeof numberName

  /** `>=` (alias for `.gte()`) */
  min<Self extends ZoudNumber>(this: Self, val: number): Self
  /** `>=` (alias for `.min()`) */
  gte<Self extends ZoudNumber>(this: Self, val: number): Self
  /** `>` */
  gt<Self extends ZoudNumber>(this: Self, val: number): Self
  /** `> 0` (alias for `.gt(0)`) */
  positive<Self extends ZoudNumber>(this: Self): Self
  /** `>= 0` (alias for `.gte(0)`) */
  nonnegative<Self extends ZoudNumber>(this: Self): Self

  /** `<=` (alias for `.lte()`) */
  max<Self extends ZoudNumber>(this: Self, val: number): Self
  /** `<=` (alias for `.max()`) */
  lte<Self extends ZoudNumber>(this: Self, val: number): Self
  /** `<` */
  lt<Self extends ZoudNumber>(this: Self, val: number): Self
  /** `< 0` (alias for `.lt(0)`) */
  negative<Self extends ZoudNumber>(this: Self): Self
  /** `<= 0` (alias for `.lte(0)`) */
  nonpositive<Self extends ZoudNumber>(this: Self): Self

  /** alias for `.step()` */
  multipleOf<Self extends ZoudNumber>(this: Self, val: number): Self
  /** alias for `.multipleOf()` */
  step<Self extends ZoudNumber>(this: Self, val: number): Self
}

function _getNumberProto() {
  return partialPrototypeOf<ZoudNumber>()(ZoudCoreProto)({
    [_check](ctx) {
      const { value } = ctx
      ;(isNumber(value) && !isNaN(value) && !isInfinite(value)) || ctx.addIssue(createIssue('NUMBER_INVALID', { input: value }))
    },

    min(min) {
      return this.gte(min)
    },
    gte(min) {
      return this.superRefine(
        (value, ctx) => {
          value >= min || ctx.addIssue(createIssue('NUMBER_INVALID_MIN', { input: value, min, equals: true }))
        },
        { when: whenIsNumber },
      )
    },
    gt(min) {
      return this.superRefine(
        (value, ctx) => {
          value > min || ctx.addIssue(createIssue('NUMBER_INVALID_MIN', { input: value, min }))
        },
        { when: whenIsNumber },
      )
    },
    positive() {
      return this.gte(1)
    },
    nonnegative() {
      return this.gte(0)
    },

    max(max) {
      return this.lte(max)
    },
    lte(max) {
      return this.superRefine(
        (value, ctx) => {
          value <= max || ctx.addIssue(createIssue('NUMBER_INVALID_MAX', { input: value, max, equals: true }))
        },
        { when: whenIsNumber },
      )
    },
    lt(max) {
      return this.superRefine(
        (value, ctx) => {
          value < max || ctx.addIssue(createIssue('NUMBER_INVALID_MAX', { input: value, max }))
        },
        { when: whenIsNumber },
      )
    },
    negative() {
      return this.lte(-1)
    },
    nonpositive() {
      return this.lte(0)
    },

    multipleOf(val) {
      return this.step(val)
    },
    step(multiplier) {
      return this.superRefine(
        (value, ctx) => {
          value % multiplier === 0 || ctx.addIssue(createIssue('NUMBER_INVALID_MULTIPLIES', { input: value, multiplier }))
        },
        { when: whenIsNumber },
      )
    },
  })
}

let prototype: ReturnType<typeof _getNumberProto>

export function getNumberProto(): ReturnType<typeof _getNumberProto> {
  return (prototype ??= _getNumberProto())
}

export function number(): ZoudNumber {
  return setPrototypeOf<ZoudNumber>()(getNumberProto())({ name: numberName })
}
