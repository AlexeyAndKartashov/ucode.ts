export { intersection, type ZoudIntersection as Intersection, type IntersectionArg } from './core/intersection.uc.ts'
export { nonnullable, type ZoudNonNullable as NonNullable } from './core/nonnullable.uc.ts'
export { nonnullish, type ZoudNonNullish as NonNullish } from './core/nonnullish.uc.ts'
export { nonoptional, type ZoudNonOptional as NonOptional } from './core/nonoptional.uc.ts'
export { nullable, type ZoudNullable as Nullable } from './core/nullable.uc.ts'
export { nullish, type ZoudNullish as Nullish } from './core/nullish.uc.ts'
export { optional, type ZoudOptional as Optional } from './core/optional.uc.ts'
export { union, type ZoudUnion as Union, type UnionArg } from './core/union.uc.ts'
export { xor, type ZoudXor as Xor, type XorArg } from './core/xor.uc.ts'

export { array, type ZoudArray as Array } from './array.uc.ts'
export { boolean, type ZoudBoolean as Boolean } from './boolean.uc.ts'
export {
  discriminatedUnion,
  getDiscriminatedOption,
  type ZoudDiscriminatedUnion as DiscriminatedUnion,
  type DiscriminatedUnionArg,
  type DiscriminatedUnionArgDisc,
} from './discriminatedUnion.uc.ts'
export {
  enumFactory as enum,
  type ZoudEnum as Enum,
  type EnumArg,
  type UnwrapEnumArg,
  type EnumArr,
  type EnumObj,
  type EnumValue,
  type EnumValues,
  type ToEnumObj,
  type ToEnumValues,
} from './enum.uc.ts'
export { literal, type ZoudLiteral as Literal, type LiteralArg, type UnwrapLiteralArg } from './literal.uc.ts'
export { never, type ZoudNever as Never } from './never.uc.ts'
export { nullFactory as null } from './null.uc.ts'
export { number, type ZoudNumber as Number } from './number.uc.ts'
export { object, looseObject, strictObject, type ZoudObject as Object, type ObjectArg } from './object.uc.ts'
export { readonly, type ZoudReadonly as Readonly } from './readonly.uc.ts'
export { string, type ZoudString as String } from './string2.uc.ts'
export { tuple, type ZoudTuple as Tuple, type TupleArg } from './tuple.uc.ts'
export { unknown, type ZoudUnknown as Unknown } from './unknown.uc.ts'

// export type { Type } from './type.uc.ts' // todo

export { type Validator, type Infer as infer, type ValidatorArg, type UnwrapValidatorArg } from './core/validator.uc.ts'
export { createIssue, type Issue } from './core/issue.uc.ts'
export { clampMax, clampMin, unwrapFactory, type MaybeFactory, type UnwrapFactory } from './core/utils.uc.ts'

// const obj = object({
//   a: string(),
//   b: number().optional(),
// })
//   .catchall(string())
//   .catchall(number())
//   .partial()
//   .safeExtend({
//     // a: number().nullable(),
//     a: string().min(10), //.nullable(),
//     c: object({
//       d: number(),
//       e: string().nullable(),
//     }),
//     // a: string(), //.min(10), //.nullable(),
//     b: () => string(),
//     // asd: string(),
//   })
//   .partialDeep()
//   .pick({ a: true, c: false })
// // .required()

// type Qwe = Pick<typeof obj, 'shape'>

// type Obj = Infer<typeof obj>
