import { assertType, isArray, isNonNullable } from 'ucode-loudash'
import { type Issue, concatIssuePaths, createIssue } from './core/issue.uc.ts'
import { _check, _issues, _max, _min, _type, _validator } from './core/symbols.uc.ts'
import { clampMax, clampMin, unwrapFactory } from './core/utils.uc.ts'
import { type Infer, type Validator, type ValidatorArg, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'
import { string } from './string.uc.ts'

export const arrayName = 'array'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [arrayName]: ZoudArray
  }
  interface ZoudIssueData {
    ARRAY_INVALID: null
    ARRAY_INVALID_LENGTH: {
      min: ZoudArray[typeof _min]
      max: ZoudArray[typeof _max]
    }
  }
}

const arr = array(string()).min(5)

function arrayMixin(arr: ZoudArray) {
  return arr.min(10)
}

arr.apply(arrayMixin)
// arr.apply((arr, count) => {
//   return arr.min(count)
// }, 123)

export type ZoudArray<V extends ValidatorArg = ValidatorArg> = Validator<
  Infer<V>[],
  {
    name: typeof arrayName
    [_validator]: V
    [_min]: number | null
    [_max]: number | null

    unwrap(): V
    // min<Self extends Validator>(this: Self, val: number): Omit<Self, 'min' | 'nonempty' | 'length'>
    // min<Self extends Validator>(this: Self, val: number): Self
    min<Self>(this: Self, val: number): Self
    max<Self extends Validator>(this: Self, val: number): Omit<Self, 'max' | 'length'>
    nonempty<Self extends Validator>(this: Self): Omit<Self, 'nonempty' | 'min' | 'length'>
    length<Self extends Validator>(this: Self, val: number): Omit<Self, 'length' | 'min' | 'max' | 'nonempty'>
  }
>

const ArrayProto: ValidatorImpl<ZoudArray> = {
  name: arrayName,
  [_type]: null as unknown as unknown[],
  [_validator]: null as unknown as Validator,
  [_min]: null,
  [_max]: null,

  unwrap() {
    return this[_validator]
  },

  min(val) {
    assertType<ZoudArray>(this)

    val = val < 0 ? 0 : val
    return {
      ...this,
      [_min]: val,
      [_max]: clampMax(val, this[_max]),
    }
  },

  max(val) {
    assertType<ZoudArray>(this)

    val = val < 0 ? 0 : val
    return {
      ...this,
      [_max]: val,
      [_min]: clampMin(this[_min], val),
    }
  },

  nonempty() {
    assertType<ZoudArray>(this)
    return this.min(1)
  },

  length(val) {
    val = val < 0 ? 0 : val

    return {
      ...this,
      [_min]: val,
      [_max]: val,
    }
  },

  [_issues](arg, failFast) {
    assertType<ZoudArray>(this)

    const issues: Issue[] = []

    if (!isArray(arg)) {
      push(issues, createIssue('ARRAY_INVALID'))
      return issues
    }

    const min = this[_min]
    const max = this[_max]
    const len = length(arg)

    if ((isNonNullable(min) && len < min) || (isNonNullable(max) && len > max)) {
      push(issues, createIssue('ARRAY_INVALID_LENGTH', { min, max }))
      if (failFast) return issues
    }

    let idx = -1
    for (const item of arg) {
      idx++

      const result = unwrapFactory(this[_validator])[_check](item, failFast)
      for (const itemIssue of result) {
        itemIssue.path = concatIssuePaths([idx], itemIssue.path)
        push(issues, itemIssue)
        if (failFast) return issues
      }
    }

    return issues
  },
}

export function array<const V extends ValidatorArg>(validator: V): ZoudArray<V>
export function array(validator: ValidatorArg): ZoudArray {
  return {
    ...ValidatorProto,
    ...ArrayProto,
    [_validator]: validator,
  }
}
