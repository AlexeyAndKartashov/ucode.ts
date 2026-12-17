/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Pretty, Writeable } from 'loudash.ucode/types'
import { assertIs, includes, isArray, isEqual, isNumber, partialPrototypeOf, setPrototypeOf, toString } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _nullable, _out, _values, createIssue } from './core/core.uc.ts'

export const enumName = 'enum'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [enumName]: ZoudEnum
  }
  interface ZoudIssues {
    ENUM_INVALID: {
      options: ReadonlyArray<EnumValue | null>
    }
  }
}

type EnumValue = string | number
type EnumLike = Readonly<Record<string, EnumValue>>
export type ToEnum<T extends EnumValue> = Pretty<{
  [k in T]: k
}>
export type EnumKeys<T extends object> = ToEnum<Exclude<keyof T, symbol>>

export type EnumArg = EnumLike

export type InferEnumOut<T extends EnumLike> = Pretty<T[keyof T]>
export type InferEnumIn<T extends EnumLike> = Pretty<T[keyof T]>

export interface ZoudEnum<E extends EnumArg = EnumArg> extends ZoudCore<InferEnumOut<E>, InferEnumIn<E>> {
  readonly name: typeof enumName
  readonly enum: E
  readonly options: Array<E[keyof E]>

  extract<Self extends ZoudEnum, const V extends keyof Self['enum']>(this: Self, values: ReadonlyArray<V>): ZoudEnum<Pick<Self['enum'], V>>

  exclude<Self extends ZoudEnum, const V extends keyof Self['enum']>(this: Self, values: ReadonlyArray<V>): ZoudEnum<Omit<Self['enum'], V>>
}

let prototype: ReturnType<typeof getEnumProto>

function getEnumProto() {
  return partialPrototypeOf<ZoudEnum>()(ZoudCoreProto)({
    [_out]: null as unknown as EnumValue,

    [_values]() {
      assertIs<ZoudEnum>(this)
      return this.options
    },

    [_check](ctx) {
      const { value } = ctx

      const { options } = this
      for (const val of options) {
        if (isEqual(value, val)) return
      }

      ctx.addIssue(
        createIssue('ENUM_INVALID', {
          input: value,
          options,
        }),
      )
    },

    extract(vals) {
      const newEnum: Writeable<EnumLike> = {}

      for (const val of vals) {
        assert(exists(this.enum, val), `Key ${toString(val)} not found in enum`)

        newEnum[val] = this.enum[val]!
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return _enum(newEnum) as any
    },

    exclude(vals) {
      const newEnum: Writeable<EnumLike> = { ...this.enum }

      for (const val of vals) {
        assert(exists(this.enum, val), `Key ${toString(val)} not found in enum`)

        delete newEnum[val]
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return _enum(newEnum) as any
    },
  })
}

export function _enum<const T extends readonly string[]>(values: T): ZoudEnum<ToEnum<T[number]>>
export function _enum<const T extends EnumLike>(entries: T): ZoudEnum<T>
/* @__NO_SIDE_EFFECTS__ */
export function _enum(arg: EnumLike | string[]): ZoudEnum {
  prototype ??= getEnumProto()

  const argIsArr = isArray(arg)

  const entries: Writeable<EnumLike> = argIsArr ? {} : arg
  if (argIsArr) {
    for (const item of arg) {
      entries[item] = item
    }
  }

  const options = getEnumValues(entries)

  return setPrototypeOf<ZoudEnum>()(prototype)({
    name: enumName,
    enum: entries,
    options,
  })
}

export function getEnumValues(entrs: EnumLike): EnumValue[] {
  const numericValues = filter(values(entrs), isNumber)

  const res: EnumValue[] = []

  for (const key of keys(entrs)) {
    const val = entrs[key]!
    if (!includes(numericValues, +key)) {
      push(res, val)
    }
  }

  return res
}
