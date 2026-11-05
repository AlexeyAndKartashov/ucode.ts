import type { RequiredAtLeastOneProperty } from '@ucode-ts/types'
import { assertIs, isArray, preallocArray, setPrototypeOf } from 'ucode-loudash'
import { invalidSchemaMsg, isSchema } from '../core/utils/isSchema.uc.ts'
import { createIssue, prefixIssuesPath } from '../core/utils/issue.uc.ts'
import { _check, _parse, _type } from '../core/utils/symbols.uc.ts'
import { whenIsArray } from '../core/utils/whens.uc.ts'
import { type Infer, type SchemaBase, SchemaBaseProto, type SchemaProto } from '../core/validator.uc.ts'

export const arrayName = 'array'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [arrayName]: ZoudArray
  }
  interface ZoudIssueData {
    ARRAY_INVALID: null
    ARRAY_INVALID_LENGTH: RequiredAtLeastOneProperty<{
      min?: number
      max?: number
    }>
  }
}

export interface ZoudArray<V extends SchemaBase = SchemaBase> extends SchemaBase<Infer<V>[]> {
  name: typeof arrayName
  element: V

  unwrap<Self extends ZoudArray>(this: Self): V
  min<Self extends ZoudArray>(this: Self, val: number): Self
  max<Self extends ZoudArray>(this: Self, val: number): Self
  nonempty<Self extends ZoudArray>(this: Self): Self
  length<Self extends ZoudArray>(this: Self, val: number): Self
}

let prototype: SchemaProto<ZoudArray>

export function array<const V extends SchemaBase>(schema: V): ZoudArray<V>
export function array(schema: SchemaBase): ZoudArray {
  assert(isSchema(schema), invalidSchemaMsg(arrayName))

  prototype ??= setPrototypeOf<SchemaProto<ZoudArray>>()(SchemaBaseProto)({
    [_type]: null as unknown as unknown[],

    [_check](ctx, failFast, depth) {
      assertIs<ZoudArray>(this)
      const { value } = ctx

      if (!isArray(value)) {
        ctx.addIssue(createIssue('ARRAY_INVALID', { input: value }))
      } else {
        const schema = this.element
        const newValue = failFast ? null : preallocArray(length(value))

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

  return setPrototypeOf<ZoudArray>()(prototype)({
    name: arrayName,
    element: schema,
  })
}
