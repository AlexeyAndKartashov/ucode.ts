/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { ParametersTail, RequiredAtLeastOneProperty } from 'loudash.ucode/types'
import { endsWith, includes, isString, partialPrototypeOf, setPrototypeOf, startsWith } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, createIssue } from '../core/core.uc.ts'
import type {
  _checks,
  _crossClonesState,
  _default,
  _getSchema,
  _hasChecks,
  _hasWhenableChecks,
  _in,
  _nullable,
  _optin,
  _optinExact,
  _optout,
  _out,
  _parse,
  _prefault,
  _propValues,
  _schema,
  _values,
} from '../core/core.uc.ts'
import { regexes } from '../regexes/index.uc.ts'
import { whenIsString } from '../utils/whens.uc.ts'

export const stringName = 'string'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [stringName]: ZoudString
  }
  interface ZoudIssues {
    STRING_INVALID: {
      format?: string
      pattern?: RegExp
    }
    STRING_INVALID_REGEX: {
      regex: RegExp
    }
    STRING_INVALID_LENGTH: RequiredAtLeastOneProperty<{
      min?: number
      max?: number
    }>
    STRING_INVALID_STARTS_WITH: {
      search: string
    }
    STRING_INVALID_ENDS_WITH: {
      search: string
    }
    STRING_INVALID_INCLUDES: {
      search: string
    }
    STRING_INVALID_CASE: {
      case: 'upper' | 'lower'
    }
  }
}

export interface ZoudString extends ZoudCore<string, string> {
  readonly name: typeof stringName

  readonly minLength: number | null
  readonly maxLength: number | null

  min<Self extends ZoudString>(this: Self, minLen: number): Self
  max<Self extends ZoudString>(this: Self, maxLen: number): Self
  length<Self extends ZoudString>(this: Self, len: number): Self
  nonempty<Self extends ZoudString>(this: Self): Self
  regex<Self extends ZoudString>(this: Self, re: RegExp): Self
  startsWith<Self extends ZoudString>(this: Self, search: string): Self
  endsWith<Self extends ZoudString>(this: Self, search: string): Self
  includes<Self extends ZoudString>(this: Self, search: string): Self
  uppercase<Self extends ZoudString>(this: Self): Self
  lowercase<Self extends ZoudString>(this: Self): Self

  toUpperCase<Self extends ZoudString>(this: Self, ...args: ParametersTail<typeof trim>): Self
  toLowerCase<Self extends ZoudString>(this: Self, ...args: ParametersTail<typeof trim>): Self
  trim<Self extends ZoudString>(this: Self, ...args: ParametersTail<typeof trim>): Self
  ltrim<Self extends ZoudString>(this: Self, ...args: ParametersTail<typeof ltrim>): Self
  rtrim<Self extends ZoudString>(this: Self, ...args: ParametersTail<typeof rtrim>): Self
}

let prototype: ReturnType<typeof getStringProto>

export function getStringProto() {
  return partialPrototypeOf<ZoudString>()(ZoudCoreProto)({
    [_check](ctx) {
      const { value } = ctx
      isString(value) || ctx.addIssue(createIssue('STRING_INVALID', { input: value }))
    },

    min(min) {
      min = min < 0 ? 0 : min

      const s = this.superRefine(
        (value, ctx) => {
          length(value) >= min || ctx.addIssue(createIssue('STRING_INVALID_LENGTH', { input: value, min }))
        },
        { when: whenIsString },
      )

      // @ts-expect-error write readonly
      s.minLength = min

      return s
    },

    max(max) {
      max = max < 0 ? 0 : max

      const s = this.superRefine(
        (value, ctx) => {
          length(value) <= max || ctx.addIssue(createIssue('STRING_INVALID_LENGTH', { input: value, max }))
        },
        { when: whenIsString },
      )

      // @ts-expect-error write readonly
      s.maxLength = max

      return s
    },

    length(len) {
      len = len < 0 ? 0 : len

      const s = this.superRefine(
        (value, ctx) => {
          length(value) === len || ctx.addIssue(createIssue('STRING_INVALID_LENGTH', { input: value, min: len, max: len }))
        },
        { when: whenIsString },
      )

      // @ts-expect-error write readonly
      s.minLength = len
      // @ts-expect-error write readonly
      s.maxLength = len

      return s
    },

    nonempty() {
      return this.min(1)
    },

    regex(re) {
      return this.superRefine(
        (value, ctx) => {
          match(value, re) || ctx.addIssue(createIssue('STRING_INVALID_REGEX', { input: value, regex: re }))
        },
        { when: whenIsString },
      )
    },

    startsWith(search) {
      return this.superRefine(
        (value, ctx) => {
          startsWith(value, search) || ctx.addIssue(createIssue('STRING_INVALID_STARTS_WITH', { input: value, search }))
        },
        { when: whenIsString },
      )
    },

    endsWith(search) {
      return this.superRefine(
        (value, ctx) => {
          endsWith(value, search) || ctx.addIssue(createIssue('STRING_INVALID_ENDS_WITH', { input: value, search }))
        },
        { when: whenIsString },
      )
    },

    includes(search) {
      return this.superRefine(
        (value, ctx) => {
          includes(value, search) || ctx.addIssue(createIssue('STRING_INVALID_INCLUDES', { input: value, search }))
        },
        { when: whenIsString },
      )
    },

    uppercase() {
      return this.superRefine(
        (value, ctx) => {
          match(value, regexes.uppercase) || ctx.addIssue(createIssue('STRING_INVALID_CASE', { input: value, case: 'upper' }))
        },
        { when: whenIsString },
      )
    },
    lowercase() {
      return this.superRefine(
        (value, ctx) => {
          match(value, regexes.lowercase) || ctx.addIssue(createIssue('STRING_INVALID_CASE', { input: value, case: 'lower' }))
        },
        { when: whenIsString },
      )
    },

    toUpperCase() {
      // @ts-expect-error realization and signature types mismatch
      return this.overwrite(uc)
    },
    toLowerCase() {
      // @ts-expect-error realization and signature types mismatch
      return this.overwrite(lc)
    },
    trim(...args) {
      // @ts-expect-error realization and signature types mismatch
      return this.overwrite((arg) => trim(arg, ...args))
    },
    ltrim(...args) {
      // @ts-expect-error realization and signature types mismatch
      return this.overwrite((arg) => ltrim(arg, ...args))
    },
    rtrim(...args) {
      // @ts-expect-error realization and signature types mismatch
      return this.overwrite((arg) => rtrim(arg, ...args))
    },
  })
}

export function string(): ZoudString {
  prototype ??= getStringProto()

  return setPrototypeOf<ZoudString>()(prototype)({
    name: stringName,
    minLength: null,
    maxLength: null,
  })
}
