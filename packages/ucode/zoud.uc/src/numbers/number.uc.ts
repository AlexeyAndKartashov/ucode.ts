import { assertIs, isInfinite, isNaN, isNumber, setPrototypeOf } from 'ucode-loudash'
import { createIssue } from '../core/utils/issue.uc.ts'
import { _check, _type } from '../core/utils/symbols.uc.ts'
import { whenIsNumber } from '../core/utils/whens.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from '../core/validator.uc.ts'

export const numberName = 'number'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [numberName]: ZoudNumber
  }
  interface ZoudIssueData {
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

export interface ZoudNumber extends SchemaBase<number> {
  name: typeof numberName

  /** `>=` (alias for `.gte()`) */
  min<Self extends SchemaBase>(this: Self, val: number): Self
  /** `>=` (alias for `.min()`) */
  gte<Self extends SchemaBase>(this: Self, val: number): Self
  /** `>` */
  gt<Self extends SchemaBase>(this: Self, val: number): Self
  /** `> 0` (alias for `.gt(0)`) */
  positive<Self extends SchemaBase>(this: Self): Self
  /** `>= 0` (alias for `.gte(0)`) */
  nonnegative<Self extends SchemaBase>(this: Self): Self

  /** `<=` (alias for `.lte()`) */
  max<Self extends SchemaBase>(this: Self, val: number): Self
  /** `<=` (alias for `.max()`) */
  lte<Self extends SchemaBase>(this: Self, val: number): Self
  /** `<` */
  lt<Self extends SchemaBase>(this: Self, val: number): Self
  /** `< 0` (alias for `.lt(0)`) */
  negative<Self extends SchemaBase>(this: Self): Self
  /** `<= 0` (alias for `.lte(0)`) */
  nonpositive<Self extends SchemaBase>(this: Self): Self

  /** alias for `.step()` */
  multipleOf<Self extends SchemaBase>(this: Self, val: number): Self
  /** alias for `.multipleOf()` */
  step<Self extends SchemaBase>(this: Self, val: number): Self
}

let prototype: SchemaProto<ZoudNumber>

export function getNumberProto(): SchemaProto<ZoudNumber> {
  prototype ??= setPrototypeOf<SchemaProto<ZoudNumber>>()(SchemaBaseProto)({
    [_type]: null as unknown as number,

    [_check](ctx) {
      const { value } = ctx
      ;(isNumber(value) && !isNaN(value) && !isInfinite(value)) || ctx.addIssue(createIssue('NUMBER_INVALID', { input: value }))
    },

    min(min) {
      assertIs<ZoudNumber>(this)
      return this.gte(min)
    },
    gte(min) {
      assertIs<ZoudNumber>(this)
      return this.superRefine(
        (value, ctx) => {
          value >= min || ctx.addIssue(createIssue('NUMBER_INVALID_MIN', { input: value, min, equals: true }))
        },
        { when: whenIsNumber },
      )
    },
    gt(min) {
      assertIs<ZoudNumber>(this)
      return this.superRefine(
        (value, ctx) => {
          value > min || ctx.addIssue(createIssue('NUMBER_INVALID_MIN', { input: value, min }))
        },
        { when: whenIsNumber },
      )
    },
    positive() {
      assertIs<ZoudNumber>(this)
      return this.gte(1)
    },
    nonnegative() {
      assertIs<ZoudNumber>(this)
      return this.gte(0)
    },

    max(max) {
      assertIs<ZoudNumber>(this)
      return this.lte(max)
    },
    lte(max) {
      assertIs<ZoudNumber>(this)
      return this.superRefine(
        (value, ctx) => {
          value <= max || ctx.addIssue(createIssue('NUMBER_INVALID_MAX', { input: value, max, equals: true }))
        },
        { when: whenIsNumber },
      )
    },
    lt(max) {
      assertIs<ZoudNumber>(this)
      return this.superRefine(
        (value, ctx) => {
          value < max || ctx.addIssue(createIssue('NUMBER_INVALID_MAX', { input: value, max }))
        },
        { when: whenIsNumber },
      )
    },
    negative() {
      assertIs<ZoudNumber>(this)
      return this.lte(-1)
    },
    nonpositive() {
      assertIs<ZoudNumber>(this)
      return this.lte(0)
    },

    multipleOf(val) {
      assertIs<ZoudNumber>(this)
      return this.step(val)
    },
    step(multiplier) {
      assertIs<ZoudNumber>(this)
      return this.superRefine(
        (value, ctx) => {
          value % multiplier === 0 || ctx.addIssue(createIssue('NUMBER_INVALID_MULTIPLIES', { input: value, multiplier }))
        },
        { when: whenIsNumber },
      )
    },
  })

  return prototype
}

export function number(): ZoudNumber {
  return setPrototypeOf<ZoudNumber>()(getNumberProto())({ name: numberName })
}
