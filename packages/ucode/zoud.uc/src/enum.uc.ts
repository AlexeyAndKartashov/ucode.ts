import type { Assign } from '@ucode-ts/types'
import { assertType, isArray, isEqual, omit, pick } from 'ucode-loudash'
import { createIssue } from 'zoud.uc'
import { _issues, _type } from './core/symbols.uc.ts'
import { type Validator, type ValidatorImpl, ValidatorProto } from './core/validator.uc.ts'

export const enumName = 'enum'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [enumName]: ZoudEnum
  }
  interface ZoudIssueData {
    ENUM_INVALID: null
  }
}

export type EnumArg = EnumArr | EnumObj
export type EnumArr = Array<string>
export type EnumObj = Record<string | number, EnumValue>
export type EnumValue = string | number
export type EnumValues = Array<EnumValue>

// prettier-ignore
export type InferEnum<E extends EnumArg> = E extends EnumArr
  ? E[number]
  : E extends EnumObj
    ? E[keyof E]
    : never

// prettier-ignore
export type ToEnumObj<E extends EnumArg> = E extends EnumArr
  ? { [K in E[number]]: K }
  : E extends EnumObj
    ? E
    : never

// prettier-ignore
export type ToEnumValues<E extends EnumArg> = ReadonlyArray<InferEnum<E>>

// prettier-ignore
export type UnwrapEnumArg<A extends EnumArg> = A extends ReadonlyArray<infer Keys extends string>
  ? { [K in Keys]: K }
  : A

type ZoudEnumCore = Validator<EnumValue, { name: typeof enumName; enum: EnumObj; values: EnumValues }>

export type ZoudEnum<E extends EnumArg = EnumArg> = Validator<
  InferEnum<E>,
  {
    name: typeof enumName
    enum: ToEnumObj<E>
    values: ToEnumValues<E>

    // prettier-ignore
    exclude<Self extends ZoudEnumCore, const K extends keyof Self['enum'], const EnumNew extends EnumObj = Omit<Self['enum'], K>>(
      this: Self,
      keys: ReadonlyArray<K>,
    ): Assign<Self, {
      [_type]: InferEnum<EnumNew>
      enum: ToEnumObj<EnumNew>
      values: ToEnumValues<EnumNew>
    }>

    // prettier-ignore
    extract<Self extends ZoudEnumCore, const K extends keyof Self['enum'], const EnumNew extends EnumObj = Pick<Self['enum'], K>>(
      this: Self,
      keys: ReadonlyArray<K>,
    ): Assign<Self, {
      [_type]: InferEnum<EnumNew>
      enum: ToEnumObj<EnumNew>
      values: ToEnumValues<EnumNew>
    }>
  }
>

const EnumProto: ValidatorImpl<ZoudEnum> = {
  name: enumName,
  [_type]: null as unknown as EnumValue,
  enum: null as unknown as EnumObj,
  values: null as unknown as EnumValues,

  [_issues](arg) {
    assertType<ZoudEnum>(this)

    for (const val of this.values) {
      if (isEqual(arg, val)) return []
    }

    return [createIssue('ENUM_INVALID')]
  },

  exclude(keys) {
    assertType<ZoudEnum>(this)

    const enumNew = omit(this.enum, keys)
    return {
      ...this,
      enum: enumNew,
      values: values(enumNew),
    } as any
  },

  extract(keys) {
    assertType<ZoudEnum>(this)

    const enumNew = pick(this.enum, keys)
    return {
      ...this,
      enum: enumNew,
      values: values(enumNew),
    } as any
  },
}

export function enumFactory<const E extends EnumArg>(arg: E): Readonly<ZoudEnum<E>>
export function enumFactory(arg: EnumArg): ZoudEnum {
  let enumObj: EnumObj = {}
  let enumValues: EnumValues = []

  if (isArray(arg)) {
    for (const item of arg) {
      if (exists(enumObj, item)) continue
      enumObj[item] = item
      push(enumValues, item)
    }
  } else {
    enumObj = arg
    enumValues = values(enumObj)
  }

  return {
    ...ValidatorProto,
    ...EnumProto,
    enum: enumObj,
    values: enumValues,
  }
}
