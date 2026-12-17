/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { RequiredAtLeastOneProperty } from 'loudash.ucode/types'
import { allocArray, isArray, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import {
  type InferIn,
  type InferOut,
  type ZoudCore,
  ZoudCoreProto,
  _check,
  _in,
  _nullable,
  _out,
  _parse,
  createIssue,
  prefixIssuesPath,
} from '../core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from '../core/type.uc.ts'
import { whenIsArray } from '../utils/whens.uc.ts'

export const arrayName = 'array'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [arrayName]: ZoudArray
  }
  interface ZoudIssues {
    ARRAY_INVALID: null
    ARRAY_INVALID_LENGTH: RequiredAtLeastOneProperty<{
      min?: number
      max?: number
    }>
  }
}

export interface ZoudArray<T extends ZoudCore = ZoudCore> extends ZoudCore<InferOut<T>[], InferIn<T>[]> {
  readonly name: typeof arrayName
  readonly element: T

  unwrap<Self extends ZoudArray>(this: Self): T
  min<Self extends ZoudArray>(this: Self, val: number): Self
  max<Self extends ZoudArray>(this: Self, val: number): Self
  nonempty<Self extends ZoudArray>(this: Self): Self
  length<Self extends ZoudArray>(this: Self, val: number): Self
}

let prototype: ReturnType<typeof getArrayProto>

function getArrayProto() {
  return partialPrototypeOf<ZoudArray>()(ZoudCoreProto)({
    [_check](ctx, failFast, depth) {
      const { value } = ctx
      if (!isArray(value)) {
        ctx.addIssue(createIssue('ARRAY_INVALID', { input: value }))
      } else {
        const schema = this.element
        const newValue = failFast ? null : allocArray(length(value))
        let idx = -1
        for (const item of value) {
          idx++
          const res = schema[_parse](item, failFast, depth + 1)
          if (res.success) {
            newValue && (newValue[idx] = res.value)
          } else {
            prefixIssuesPath([idx], ...res.issues)
            ctx.addIssue(...res.issues)
            if (failFast) return
          }
        }
        if (ctx.success && newValue) {
          ctx.value = newValue
        }
      }
    },
    unwrap() {
      return this.element
    },
    min(min) {
      min = min < 0 ? 0 : min
      return this.superRefine(
        (value, ctx) => {
          length(value) >= min || ctx.addIssue(createIssue('ARRAY_INVALID_LENGTH', { input: value, min }))
        },
        { when: whenIsArray },
      )
    },
    max(max) {
      max = max < 0 ? 0 : max
      return this.superRefine(
        (value, ctx) => {
          length(value) <= max || ctx.addIssue(createIssue('ARRAY_INVALID_LENGTH', { input: value, max }))
        },
        { when: whenIsArray },
      )
    },
    nonempty() {
      return this.min(1)
    },
    length(len) {
      len = len < 0 ? 0 : len
      return this.superRefine(
        (value, ctx) => {
          length(value) === len || ctx.addIssue(createIssue('ARRAY_INVALID_LENGTH', { input: value, min: len, max: len }))
        },
        { when: whenIsArray },
      )
    },
  })
}

export function array<const S extends ZoudCore>(schema: S): ZoudArray<S>
/* @__NO_SIDE_EFFECTS__ */
export function array(schema: ZoudCore): ZoudArray {
  assert(isZoudType(schema), invalidZoudTypeMsg(arrayName))

  prototype ??= getArrayProto()

  return setPrototypeOf<ZoudArray>()(prototype)({
    name: arrayName,
    element: schema,
  })
}
