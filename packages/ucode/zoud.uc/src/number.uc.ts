import type { Assign, ObjectMethods, Satisfies } from '@ucode-ts/types'
import {
  assertType,
  isFinite,
  isInt32,
  isInt64,
  isInteger,
  isJsNumber,
  isNaN,
  isNullable,
  isNumber,
  isUint32,
  isUint64,
} from 'ucode-loudash'
import { type Issue, createIssue } from './core/issue.uc.ts'
import {
  _bit,
  _bitUnsigned,
  _int,
  _issues,
  _js,
  _max,
  _maxEquals,
  _min,
  _minEquals,
  _nan,
  _nullable,
  _step,
  _type,
} from './core/symbols.uc.ts'
import { clampMax, clampMin } from './core/utils.uc.ts'
import { type Infer, type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const numberName = 'number'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [numberName]: ZoudNumber
  }
  interface ZoudIssueData {
    NUMBER_INVALID: null
    NUMBER_INVALID_NAN: null
    NUMBER_INVALID_JS: null
    NUMBER_INVALID_MULTIPLIER: null
    NUMBER_INVALID_INT: {
      bit: ZoudNumber[typeof _bit]
      unsigned: ZoudNumber[typeof _bitUnsigned]
    }
    NUMBER_INVALID_RANGE: {
      min: ZoudNumber[typeof _min]
      minEquals: ZoudNumber[typeof _minEquals]
      max: ZoudNumber[typeof _max]
      maxEquals: ZoudNumber[typeof _maxEquals]
    }
  }
}

type MinMethods = Satisfies<'min' | 'gt' | 'gte' | 'positive' | 'nonnegative', keyof ZoudNumber>
type MaxMethods = Satisfies<'max' | 'lt' | 'lte' | 'negative' | 'nonpositive', keyof ZoudNumber>
type IntMethods = Satisfies<'int' | 'int32' | 'uint32' | 'int64' | 'uint64', keyof ZoudNumber>

// prettier-ignore
export type ZoudNumber = Validator<
  number,
  {
    name: typeof numberName,
    [_min]: number | null
    [_minEquals]: boolean
    [_max]: number | null
    [_maxEquals]: boolean
    [_step]: number | null
    [_nan]: boolean
    [_js]: boolean
    [_int]: boolean
    [_bit]: 32 | 64 | null
    [_bitUnsigned]: boolean

    /** `>=` (alias for `.gte()`) */
    min<Self extends Validator>(this: Self, val: number): Omit<Self, MinMethods | 'nan'>
    /** `>=` (alias for `.min()`) */
    gte<Self extends Validator>(this: Self, val: number): Omit<Self, MinMethods | 'nan'>
    /** `>` */
    gt<Self extends Validator>(this: Self, val: number): Omit<Self, MinMethods | 'nan'>
    /** `> 0` (alias for `.gt(0)`) */
    positive<Self extends Validator>(this: Self): Omit<Self, MinMethods | 'nan'>
    /** `>= 0` (alias for `.gte(0)`) */
    nonnegative<Self extends Validator>(this: Self): Omit<Self, MinMethods | 'nan'>

    /** `<=` (alias for `.lte()`) */
    max<Self extends Validator>(this: Self, val: number): Omit<Self, MaxMethods | 'nan'>
    /** `<=` (alias for `.max()`) */
    lte<Self extends Validator>(this: Self, val: number): Omit<Self, MaxMethods | 'nan'>
    /** `<` */
    lt<Self extends Validator>(this: Self, val: number): Omit<Self, MaxMethods | 'nan'>
    /** `< 0` (alias for `.lt(0)`) */
    negative<Self extends Validator>(this: Self): Omit<Self, MaxMethods | 'nan'>
    /** `<= 0` (alias for `.lte(0)`) */
    nonpositive<Self extends Validator>(this: Self): Omit<Self, MaxMethods | 'nan'>

    /** alias for `.step()` */
    multipleOf<Self extends Validator>(this: Self, val: number): Omit<Self, 'multipleOf' | 'step' | 'nan'>
    /** alias for `.multipleOf()` */
    step<Self extends Validator>(this: Self, val: number): Omit<Self, 'step' | 'multipleOf' | 'nan'>

    nan<Self extends Validator>(this: Self): Omit<
      Assign<Self, {
        [_type]: Exclude<Infer<Self>, number> | NaN
        [_nan]: true
      }>,
      keyof ObjectMethods<ValidatorImpl<Self>>
    >

    js<Self extends Validator>(this: Self): Omit<
      Assign<Self, {
        [_type]: Exclude<Infer<Self>, number> | JsNumber
        [_js]: true
      }>,
      'js' | IntMethods | 'nan'
    >

    int<Self extends Validator>(this: Self): Omit<
      Assign<Self, {
        [_type]: Exclude<Infer<Self>, number> | Int
        [_int]: true
        [_bit]: null
        [_bitUnsigned]: false
      }>,
      IntMethods | 'js' | 'nan'
    >
    int32<Self extends Validator>(this: Self): Omit<
      Assign<Self, {
        [_type]: Exclude<Infer<Self>, number> | Int32
        [_int]: true
        [_bit]: 32
        [_bitUnsigned]: false
      }>,
      IntMethods | 'js' | 'nan'
    >
    uint32<Self extends Validator>(this: Self): Omit<
      Assign<Self, {
        [_type]: Exclude<Infer<Self>, number> | UInt32
        [_int]: true
        [_bit]: 32
        [_bitUnsigned]: true
      }>,
      IntMethods | 'js' | 'nonnegative' | 'negative' | 'nonpositive' | 'nan'
    >
    int64<Self extends Validator>(this: Self): Omit<
      Assign<Self, {
        [_type]: Exclude<Infer<Self>, number> | Int64
        [_int]: true
        [_bit]: 64
        [_bitUnsigned]: false
      }>,
      IntMethods | 'js' | 'nan'
    >
    uint64<Self extends Validator>(this: Self): Omit<
      Assign<Self, {
        [_type]: Exclude<Infer<Self>, number> | UInt64
        [_int]: true
        [_bit]: 64
        [_bitUnsigned]: true
      }>,
      IntMethods | 'js' | 'nonnegative' | 'negative' | 'nonpositive' | 'nan'
    >
  }
>

const NumberProto: ValidatorImpl<ZoudNumber> = {
  name: numberName,
  [_type]: null as unknown as number,
  [_min]: null,
  [_minEquals]: false,
  [_max]: null,
  [_maxEquals]: false,
  [_step]: null,
  [_nan]: false,
  [_js]: false,
  [_int]: false,
  [_bit]: null,
  [_bitUnsigned]: false,

  [_issues](arg, failFast) {
    assertType<ZoudNumber>(this)

    if (!isNumber(arg)) {
      return [createIssue('NUMBER_INVALID')]
    }

    const isNan = isNaN(arg)

    if (this[_nan] && !isNan) {
      return [createIssue('NUMBER_INVALID_NAN')]
    }
    if (isNan || !isFinite(arg)) {
      return [createIssue('NUMBER_INVALID')]
    }

    const issues: Issue[] = []

    if (this[_step] && arg % this[_step] !== 0) {
      push(issues, createIssue('NUMBER_INVALID_MULTIPLIER'))
      if (failFast) return issues
    }

    if (this[_js] && !isJsNumber(arg)) {
      push(issues, createIssue('NUMBER_INVALID_JS'))
      if (failFast) return issues
    }

    if (this[_int]) {
      // prettier-ignore
      const validator = !this[_bit] ? isInteger
        : this[_bit] === 32 ? (this[_bitUnsigned] ? isUint32 : isInt32)
        : (this[_bitUnsigned] ? isUint64 : isInt64)

      if (!validator(arg)) {
        push(
          issues,
          createIssue('NUMBER_INVALID_INT', {
            bit: this[_bit],
            unsigned: this[_bitUnsigned],
          }),
        )
        if (failFast) return issues
      }
    }

    const min = this[_min]
    const minEquals = this[_minEquals]
    const max = this[_max]
    const maxEquals = this[_maxEquals]

    if ((isNullable(min) || (minEquals ? arg >= min : arg > min)) && (isNullable(max) || (maxEquals ? arg <= max : arg < max))) {
      // do nothing
    } else {
      push(
        issues,
        createIssue('NUMBER_INVALID_RANGE', {
          min,
          minEquals,
          max,
          maxEquals,
        }),
      )
      if (failFast) return issues
    }

    return issues
  },

  min(val) {
    assertType<ZoudNumber>(this)
    return this.gte(val)
  },
  gte(val) {
    assertType<ZoudNumber>(this)
    return {
      ...this,
      [_min]: val,
      [_max]: clampMax(val, this[_max]),
      [_minEquals]: true,
    }
  },
  gt(val) {
    assertType<ZoudNumber>(this)
    return {
      ...this,
      [_min]: val,
      [_max]: clampMax(val, this[_max]),
      [_minEquals]: false,
    }
  },
  positive() {
    assertType<ZoudNumber>(this)
    return this.gte(1)
  },
  nonnegative() {
    assertType<ZoudNumber>(this)
    return this.gte(0)
  },

  max(val) {
    assertType<ZoudNumber>(this)
    return this.lte(val)
  },
  lte(val) {
    assertType<ZoudNumber>(this)
    return {
      ...this,
      [_max]: val,
      [_min]: clampMin(this[_min], val),
      [_maxEquals]: true,
    }
  },
  lt(val) {
    assertType<ZoudNumber>(this)
    return {
      ...this,
      [_max]: val,
      [_min]: clampMin(this[_min], val),
      [_maxEquals]: false,
    }
  },
  negative() {
    assertType<ZoudNumber>(this)
    return this.lte(-1)
  },
  nonpositive() {
    assertType<ZoudNumber>(this)
    return this.lte(0)
  },

  multipleOf(val) {
    assertType<ZoudNumber>(this)
    return this.step(val)
  },
  step(val) {
    return {
      ...this,
      [_step]: val,
    }
  },

  nan() {
    return {
      ...this,
      [_type]: null as unknown as NaN,
      [_nan]: true,
    } as any
  },

  js() {
    return {
      ...this,
      [_js]: true,
    } as any
  },

  int() {
    return {
      ...this,
      [_int]: true,
      [_bit]: null,
      [_bitUnsigned]: false,
    } as any
  },
  int32() {
    return {
      ...this,
      [_int]: true,
      [_bit]: 32,
      [_bitUnsigned]: false,
    } as any
  },
  uint32() {
    return {
      ...this,
      [_int]: true,
      [_bit]: 32,
      [_bitUnsigned]: true,
    } as any
  },
  int64() {
    return {
      ...this,
      [_int]: true,
      [_bit]: 64,
      [_bitUnsigned]: false,
    } as any
  },
  uint64() {
    return {
      ...this,
      [_int]: true,
      [_bit]: 64,
      [_bitUnsigned]: true,
    } as any
  },
}

export function number(): Readonly<ZoudNumber> {
  return {
    ...ValidatorProto,
    ...NumberProto,
  }
}
