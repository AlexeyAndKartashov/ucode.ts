export type * as schemas from './schemas.uc.d.ts'

// core
export { catchFactory as catch, type ZoudCatch } from './core/catch.uc.ts'
export { check, type ZoudCheck, type ZoudCheckCtx, type ZoudCheckFn, type ZoudCheckWhen } from './core/check.uc.ts'
export { defaultFactory as default, type ZoudDefault } from './core/default.uc.ts'
export { intersection, type ZoudIntersection } from './core/intersection.uc.ts'
export { nonnullable, type ZoudNonNullable } from './core/nonnullable.uc.ts'
export { nonnullish, type ZoudNonNullish } from './core/nonnullish.uc.ts'
export { nonoptional, type ZoudNonOptional } from './core/nonoptional.uc.ts'
export { nullable, type ZoudNullable } from './core/nullable.uc.ts'
export { nullish, type ZoudNullish } from './core/nullish.uc.ts'
export { optional, type ZoudOptional } from './core/optional.uc.ts'
export { overwrite, type ZoudOverwriteFn } from './core/overwrite.uc.ts'
export { prefault, type ZoudPrefault } from './core/prefault.uc.ts'
export { refine, type ZoudRefineFn, type ZoudRefineParams } from './core/refine.uc.ts'
export { superRefine } from './core/superRefine.uc.ts'
export { union, type UnionArg, type ZoudUnion } from './core/union.uc.ts'
export type { SchemaBase as Validator, Infer as infer, Schema as ValidatorArg, KnownSchema as KnownValidator } from './core/validator.uc.ts'
export { xor, type ZoudXor, type XorArg } from './core/xor.uc.ts'
export type { Ctx } from './core/utils/context.uc.ts'
export { createIssue, type Issue } from './core/utils/issue.uc.ts'
export type { ParseResult, ParseResultSuccess, ParseResultError } from './core/utils/types.uc.ts'
export {
  unwrapGetter as unwrapFactory,
  type MaybeGetter as MaybeFactory,
  type UnwrapGetter as UnwrapFactory,
} from './core/utils/unwrapGetter.uc.ts'
export { ensureSchema as unwrapSchemaFactory } from './core/utils/isSchema.uc.ts'

// arrays
export { array, type ZoudArray } from './arrays/array.uc.ts'
export { tuple, type ZoudTuple, type TupleArg } from './arrays/tuple.uc.ts'

// coerce
export * as coerce from './coerce/index.uc.ts'
export type { ZoudCoercedBoolean } from './coerce/boolean.uc.ts'
export type { ZoudCoercedNumber } from './coerce/number.uc.ts'
export type { ZoudCoercedString } from './coerce/string.uc.ts'

// numbers
export { ieee754, type ZoudIeee754 } from './numbers/ieee754.uc.ts'
export { infinity, type ZoudInfinity } from './numbers/infinity.uc.ts'
export { int, type ZoudInt } from './numbers/int.uc.ts'
export { int32, type ZoudInt32 } from './numbers/int32.uc.ts'
export { int64, type ZoudInt64 } from './numbers/int64.uc.ts'
export { nan, type ZoudNaN } from './numbers/nan.uc.ts'
export { number, type ZoudNumber } from './numbers/number.uc.ts'
export { uint32, type ZoudUInt32 } from './numbers/uint32.uc.ts'
export { uint64, type ZoudUInt64 } from './numbers/uint64.uc.ts'

// objects
export { deepPartial, type DeepPartial } from './objects/deepPartial.uc.ts'
export { object, looseObject, strictObject, type ZoudObject, type ObjectArg } from './objects/object.uc.ts'
export { record, looseRecord, partialRecord, type ZoudRecord, type RecordArgKey, type RecordArgValue } from './objects/record.uc.ts'

// strings
export { string, type ZoudString } from './strings/string.uc.ts'

// another
export { any, type ZoudAny } from './any.uc.ts'
export { boolean, type ZoudBoolean } from './boolean.uc.ts'
export { custom, type ZoudCustom } from './custom.uc.ts'
export {
  discriminatedUnion,
  getDiscriminatedOption,
  type ZoudDiscriminatedUnion,
  type DiscriminatedUnionArg,
  type DiscriminatedUnionArgDisc,
} from './discriminatedUnion.uc.ts'
export {
  enumFactory as enum,
  type ZoudEnum,
  type EnumArg,
  type EnumArr,
  type EnumObj,
  type EnumValue,
  type EnumValues,
  type ToEnumObj,
  type ToEnumValues,
} from './enum.uc.ts'
export { literal, type ZoudLiteral, type LiteralArg, type UnwrapLiteralArg } from './literal.uc.ts'
export { never, type ZoudNever } from './never.uc.ts'
export { nullFactory as null } from './null.uc.ts'
export { property } from './property.uc.ts'
export { properties } from './properties.uc.ts'
export { readonly, type ZoudReadonly } from './readonly.uc.ts'
export { symbol, type ZoudSymbol } from './symbol.uc.ts'
export { unknown, type ZoudUnknown } from './unknown.uc.ts'
export { validate } from './validate.uc.ts'
