/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { ParametersTail, RequiredAtLeastOneProperty } from 'loudash.ucode/types'
import { assertIs, endsWith, includes, isString, partialPrototypeOf, setPrototypeOf, startsWith } from 'loudash.ucode'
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

  min<Self>(this: Self, minLen: number): Self
  max<Self>(this: Self, maxLen: number): Self
  length<Self>(this: Self, len: number): Self
  nonempty<Self>(this: Self): Self
  regex<Self>(this: Self, re: RegExp): Self
  startsWith<Self>(this: Self, search: string): Self
  endsWith<Self>(this: Self, search: string): Self
  includes<Self>(this: Self, search: string): Self
  uppercase<Self>(this: Self): Self
  lowercase<Self>(this: Self): Self

  toUpperCase<Self>(this: Self, ...args: ParametersTail<typeof trim>): Self
  toLowerCase<Self>(this: Self, ...args: ParametersTail<typeof trim>): Self
  trim<Self>(this: Self, ...args: ParametersTail<typeof trim>): Self
  ltrim<Self>(this: Self, ...args: ParametersTail<typeof ltrim>): Self
  rtrim<Self>(this: Self, ...args: ParametersTail<typeof rtrim>): Self
}

let prototype: ReturnType<typeof getStringProto>

export function getStringProto() {
  return partialPrototypeOf<ZoudString>()(ZoudCoreProto)({
    [_check](ctx) {
      const { value } = ctx
      isString(value) || ctx.addIssue(createIssue('STRING_INVALID', { input: value }))
    },

    min(min) {
      assertIs<ZoudString>(this)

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
      assertIs<ZoudString>(this)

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
      assertIs<ZoudString>(this)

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
      assertIs<ZoudString>(this)

      return this.min(1)
    },

    regex(re) {
      assertIs<ZoudString>(this)

      return this.superRefine(
        (value, ctx) => {
          match(value, re) || ctx.addIssue(createIssue('STRING_INVALID_REGEX', { input: value, regex: re }))
        },
        { when: whenIsString },
      )
    },

    startsWith(search) {
      assertIs<ZoudString>(this)

      return this.superRefine(
        (value, ctx) => {
          startsWith(value, search) || ctx.addIssue(createIssue('STRING_INVALID_STARTS_WITH', { input: value, search }))
        },
        { when: whenIsString },
      )
    },

    endsWith(search) {
      assertIs<ZoudString>(this)

      return this.superRefine(
        (value, ctx) => {
          endsWith(value, search) || ctx.addIssue(createIssue('STRING_INVALID_ENDS_WITH', { input: value, search }))
        },
        { when: whenIsString },
      )
    },

    includes(search) {
      assertIs<ZoudString>(this)

      return this.superRefine(
        (value, ctx) => {
          includes(value, search) || ctx.addIssue(createIssue('STRING_INVALID_INCLUDES', { input: value, search }))
        },
        { when: whenIsString },
      )
    },

    uppercase() {
      assertIs<ZoudString>(this)

      return this.superRefine(
        (value, ctx) => {
          match(value, regexes.uppercase) || ctx.addIssue(createIssue('STRING_INVALID_CASE', { input: value, case: 'upper' }))
        },
        { when: whenIsString },
      )
    },
    lowercase() {
      assertIs<ZoudString>(this)

      return this.superRefine(
        (value, ctx) => {
          match(value, regexes.lowercase) || ctx.addIssue(createIssue('STRING_INVALID_CASE', { input: value, case: 'lower' }))
        },
        { when: whenIsString },
      )
    },

    toUpperCase() {
      assertIs<ZoudString>(this)

      // @ts-expect-error realization and signature types mismatch
      return this.overwrite(uc)
    },
    toLowerCase() {
      assertIs<ZoudString>(this)

      // @ts-expect-error realization and signature types mismatch
      return this.overwrite(lc)
    },
    trim(...args) {
      assertIs<ZoudString>(this)

      // @ts-expect-error realization and signature types mismatch
      return this.overwrite((arg) => trim(arg, ...args))
    },
    ltrim(...args) {
      assertIs<ZoudString>(this)

      // @ts-expect-error realization and signature types mismatch
      return this.overwrite((arg) => ltrim(arg, ...args))
    },
    rtrim(...args) {
      assertIs<ZoudString>(this)

      // @ts-expect-error realization and signature types mismatch
      return this.overwrite((arg) => rtrim(arg, ...args))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function string(): ZoudString {
  prototype ??= getStringProto()

  return setPrototypeOf<ZoudString>()(prototype)({
    name: stringName,
    minLength: null,
    maxLength: null,
  })
}
