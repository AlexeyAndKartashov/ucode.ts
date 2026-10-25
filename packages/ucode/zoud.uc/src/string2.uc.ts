import type { Assign } from '@ucode-ts/types'
import { assertType, endsWith, includes, isNonNullable, isString, startsWith } from 'ucode-loudash'
import { type Issue, createIssue } from './core/issue.uc.ts'
import {
  _check,
  _endsWith,
  _includes,
  _issues,
  _lowercase,
  _max,
  _min,
  _regex,
  _startsWith,
  _transform,
  _type,
  _uppercase,
  _validator,
} from './core/symbols.uc.ts'
import { clampMax, clampMin } from './core/utils.uc.ts'
import { type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const stringName2 = 'string2'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [stringName2]: ZoudString
  }
  interface ZoudIssueData {
    STRING_INVALID: null
    STRING_INVALID_REGEX: {
      regex: ZoudString[typeof _regex]
    }
    STRING_INVALID_LENGTH: {
      min: ZoudString[typeof _min]
      max: ZoudString[typeof _max]
    }
    STRING_INVALID_STARTS_WITH: {
      search: ZoudString[typeof _startsWith]
    }
    STRING_INVALID_ENDS_WITH: {
      search: ZoudString[typeof _endsWith]
    }
    STRING_INVALID_INCLUDES: {
      search: ZoudString[typeof _includes]
    }
  }
}

type StringTransformFn = (arg: string) => string

// prettier-ignore
export type ZoudString = Validator<
  string,
  {
    name: typeof stringName2
    [_min]: number | null
    [_max]: number | null
    [_regex]: RegExp | null
    [_startsWith]: string | null
    [_endsWith]: string | null
    [_includes]: string | null
    [_transform]?: StringTransformFn
    [_validator]?: ZoudString
    // [_uppercase]?: boolean
    // [_lowercase]?: boolean

    min<Self extends Validator>(this: Self, minLen: number): Omit<Self, 'min' | 'length' | 'nonempty'>
    max<Self extends Validator>(this: Self, maxLen: number): Omit<Self, 'max' | 'length'>
    length<Self extends Validator>(this: Self, len: number): Omit<Self, 'length' | 'min' | 'max' | 'nonempty'>
    nonempty<Self extends Validator>(this: Self): Omit<Self, 'nonempty' | 'length' | 'min'>
    regex<Self extends Validator>(this: Self, re: RegExp): Omit<Self, 'regex'>
    startsWith<Self extends Validator>(this: Self, search: string): Omit<Self, 'startsWith'>
    endsWith<Self extends Validator>(this: Self, search: string): Omit<Self, 'endsWith'>
    includes<Self extends Validator>(this: Self, search: string): Omit<Self, 'includes'>
    uppercase<Self extends Validator>(this: Self): Omit<
      Assign<ZoudString, {
        [_transform]: StringTransformFn
        [_validator]: Self
      }>,
      'uppercase'
    >
    // lowercase<Self extends Validator>(this: Self): Omit<Self, 'lowercase'>
    // trim<Self extends Validator>(this: Self): Omit<Self, 'trim'>
  }
>

const StringProto: ValidatorImpl<ZoudString> = {
  name: stringName2,
  [_type]: null as unknown as string,
  [_min]: null,
  [_max]: null,
  [_regex]: null,
  [_startsWith]: null,
  [_endsWith]: null,
  [_includes]: null,

  uppercase() {
    return {
      ...string(),
      [_validator]: this,
      [_transform]: (arg: string) => uc(arg),
    }
  },

  [_issues](arg, failFast) {
    assertType<ZoudString>(this)

    if (!isString(arg)) return [createIssue('STRING_INVALID')]

    if (this[_validator]) {
      const issues = this[_validator][_check](arg, failFast)
      if (length(issues) && failFast) {
        return issues
      }

      const transformFn = this[_validator][_transform]
      const str = transformFn ? transformFn(arg) : arg
    }

    const issues: Issue[] = this[_validator] ? this[_validator][_check](arg, failFast) : []

    if (length(issues) && failFast) {
      return issues
    }

    const len = length(arg)
    const min = this[_min]
    const max = this[_max]
    if ((isNonNullable(min) && len < min) || (isNonNullable(max) && len > max)) {
      push(issues, createIssue('STRING_INVALID_LENGTH', { min, max }))
      if (failFast) return issues
    }

    if (this[_startsWith] && !startsWith(arg, this[_startsWith])) {
      push(issues, createIssue('STRING_INVALID_STARTS_WITH', { search: this[_startsWith] }))
      if (failFast) return issues
    }

    if (this[_endsWith] && !endsWith(arg, this[_endsWith])) {
      push(issues, createIssue('STRING_INVALID_ENDS_WITH', { search: this[_endsWith] }))
      if (failFast) return issues
    }

    if (this[_includes] && !includes(arg, this[_includes])) {
      push(issues, createIssue('STRING_INVALID_INCLUDES', { search: this[_includes] }))
      if (failFast) return issues
    }

    if (this[_regex] && !match(arg, this[_regex])) {
      push(issues, createIssue('STRING_INVALID_REGEX', { regex: this[_regex] }))
      if (failFast) return issues
    }

    return issues
  },

  min(val) {
    assertType<ZoudString>(this)

    val = val < 0 ? 0 : val

    return {
      ...this,
      [_min]: val,
      [_max]: clampMax(val, this[_max]),
    }
  },

  max(val) {
    assertType<ZoudString>(this)

    val = val < 0 ? 0 : val

    return {
      ...this,
      [_max]: val,
      [_min]: clampMin(this[_min], val),
    }
  },

  length(val) {
    val = val < 0 ? 0 : val

    return {
      ...this,
      [_min]: val,
      [_max]: val,
    }
  },

  nonempty() {
    assertType<ZoudString>(this)
    return this.min(1)
  },

  regex(re) {
    return {
      ...this,
      [_regex]: re,
    }
  },

  startsWith(search) {
    return {
      ...this,
      [_startsWith]: search,
    }
  },

  endsWith(search) {
    return {
      ...this,
      [_endsWith]: search,
    }
  },

  includes(search) {
    return {
      ...this,
      [_includes]: search,
    }
  },

  // uppercase() {
  //   return {
  //     ...this,
  //     [_uppercase]: true,
  //     [_lowercase]: false,
  //   }
  // },

  // lowercase() {
  //   return {
  //     ...this,
  //     [_lowercase]: true,
  //     [_uppercase]: false,
  //   }
  // },
}

export function string(): Readonly<ZoudString> {
  return {
    ...ValidatorProto,
    ...StringProto,
  }
}
