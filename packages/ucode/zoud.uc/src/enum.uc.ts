import { assertIs, isArray, isEqual, setPrototypeOf, toString } from 'ucode-loudash'
import { createIssue } from './core/utils/issue.uc.ts'
import { _check, _nullable, _type } from './core/utils/symbols.uc.ts'
import { type SchemaBase, SchemaBaseProto, type SchemaProto } from './core/validator.uc.ts'

export const enumName = 'enum'

declare module 'zoud.uc' {
  interface ZoudValidators {
    [enumName]: ZoudEnum
  }
  interface ZoudIssueData {
    ENUM_INVALID: {
      options: ReadonlyArray<EnumValue | null>
    }
  }
}

export type EnumArg = EnumArr | EnumObj
export type EnumArr = Array<string>
export type EnumObj = Record<string | number, EnumValue>
export type EnumValue = string | number
export type EnumValues = Array<EnumValue>

export type InferEnum<E extends EnumArg> =
  E extends EnumArr ? E[number]
  : E extends EnumObj ? E[keyof E]
  : never

export type ToEnumObj<E extends EnumArg> =
  E extends EnumArr ? { [K in E[number] as K extends string | number ? K : never]: K }
  : E extends EnumObj ? E
  : never

// prettier-ignore
export type ToEnumValues<E extends EnumArg> = ReadonlyArray<InferEnum<E>>

// prettier-ignore
// export type UnwrapEnumArg<A extends EnumArg> =
//   A extends ReadonlyArray<infer Keys extends string>
//     ? { [K in Keys]: K }
//     : A

export interface ZoudEnum<E extends EnumArg = EnumArg> extends SchemaBase<InferEnum<E>> {
  name: typeof enumName
  enum: ToEnumObj<E>
  options: ToEnumValues<E>

  extract<Self extends ZoudEnum, const V extends keyof Self['enum'], const EnumNew extends EnumObj = Pick<Self['enum'], V>>(
    this: Self,
    values: ReadonlyArray<V>,
  ): ZoudEnum<EnumNew>

  exclude<Self extends ZoudEnum, const V extends keyof Self['enum'], const EnumNew extends EnumObj = Omit<Self['enum'], V>>(
    this: Self,
    values: ReadonlyArray<V>,
  ): ZoudEnum<EnumNew>
}

let prototype: SchemaProto<ZoudEnum>

export function enumFactory<const E extends EnumArg>(arg: E): ZoudEnum<E>
export function enumFactory(arg: EnumArg): ZoudEnum {
  prototype ??= setPrototypeOf<SchemaProto<ZoudEnum>>()(SchemaBaseProto)({
    [_type]: null as unknown as EnumValue,

    [_check](ctx) {
      assertIs<ZoudEnum>(this)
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
      const newEnum: EnumObj = {}

      for (const val of vals) {
        assert(exists(this.enum, val), `Key ${toString(val)} not found in enum`)

        newEnum[val] = this.enum[val]
      }

      return enumFactory(newEnum as any)
    },

    exclude(vals) {
      const newEnum: EnumObj = { ...this.enum }

      for (const val of vals) {
        assert(exists(this.enum, val), `Key ${toString(val)} not found in enum`)

        delete newEnum[val]
      }

      return enumFactory(newEnum as any)
    },

    // [_extends](other) {
    //   assertIs<ZoudEnum>(this)

    //   if (other.name === enumName || other.name === literalName) {
    //     if (length(this.values) > length(other.values)) {
    //       return false
    //     }

    //     for (const val of this.values) {
    //       if (!includes(other.values, val)) {
    //         return false
    //       }
    //     }
    //   } else {
    //     for (const val of this.values) {
    //       switch (true) {
    //         case isString(val):
    //           if (other.name !== stringName) return false
    //           break

    //         case isNumber(val):
    //           // todo: int/uint/etc ?
    //           if (other.name !== numberName) return false
    //           break

    //         default:
    //           assertNever(val)
    //       }
    //     }
    //   }

    //   return true
    // },
  })

  const argIsArr = isArray(arg)

  const enumObj: EnumObj = argIsArr ? {} : arg
  const enumOptions: EnumValues = argIsArr ? [] : values(arg)

  if (argIsArr) {
    for (const item of arg) {
      enumObj[item] = item
      push(enumOptions, item)
    }
  }

  return setPrototypeOf<ZoudEnum>()(prototype)({
    name: enumName,
    enum: enumObj,
    options: enumOptions,
  })
}
