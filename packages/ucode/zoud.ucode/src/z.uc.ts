/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export type { ZoudTypes, ZoudIssues } from 'zoud.ucode'
export { regexes } from './z/regexes/index.uc.ts'

// core
export {
  type Infer as infer,
  type InferIn as input,
  type InferOut as output,
  type ZoudIssueData,
  createIssue as issue,
  NEVER,
  UNDEFINED,
} from './z/core/core.uc.ts'
export { _catch as catch, type ZoudCatch } from './z/core/catch.uc.ts'
export { check, type ZoudCheck, type ZoudCheckCtx, type ZoudCheckFn, type ZoudCheckWhen } from './z/core/check.uc.ts'
export { defaultSchema as default, type ZoudDefault } from './z/core/default.uc.ts'
export { exactOptional, type ZoudExactOptional } from './z/core/exactOptional.uc.ts'
export { intersection, type ZoudIntersection } from './z/core/intersection.uc.ts'
// export { nonnullable, type ZoudNonNullable } from './z/core/nonnullable.uc.ts'
// export { nonnullish, type ZoudNonNullish } from './z/core/nonnullish.uc.ts'
export { nonoptional, type ZoudNonOptional } from './z/core/nonoptional.uc.ts'
export { nullable, type ZoudNullable } from './z/core/nullable.uc.ts'
// export { nullish, type ZoudNullish } from './z/core/nullish.uc.ts'
export { optional, type ZoudOptional } from './z/core/optional.uc.ts'
export { overwrite, type ZoudOverwriteFn } from './z/core/overwrite.uc.ts'
export { pipe, type ZoudPipe } from './z/core/pipe.uc.ts'
export { prefault, type ZoudPrefault } from './z/core/prefault.uc.ts'
export { refine, type ZoudRefineFn, type ZoudRefineParams } from './z/core/refine.uc.ts'
export { superRefine } from './z/core/superRefine.uc.ts'
export { transform, type ZoudTransform } from './z/core/transform.uc.ts'
export { isZoudType, type ZoudType } from './z/core/type.uc.ts'
export { union, type UnionArg, type ZoudUnion } from './z/core/union.uc.ts'
export { xor, type ZoudXor, type XorArg } from './z/core/xor.uc.ts'

// arrays
export { array, type ZoudArray } from './z/arrays/array.uc.ts'
export { tuple, type ZoudTuple, type TupleArg } from './z/arrays/tuple.uc.ts'

// coerce
export * as coerce from './z/coerce/index.uc.ts'
export type { ZoudCoercedBoolean } from './z/coerce/boolean.uc.ts'
export type { ZoudCoercedNumber } from './z/coerce/number.uc.ts'
export type { ZoudCoercedString } from './z/coerce/string.uc.ts'

// numbers
export { ieee754, type ZoudIeee754 } from './z/numbers/ieee754.uc.ts'
export { infinity, type ZoudInfinity } from './z/numbers/infinity.uc.ts'
export { int, type ZoudInt } from './z/numbers/int.uc.ts'
export { int32, type ZoudInt32 } from './z/numbers/int32.uc.ts'
export { int64, type ZoudInt64 } from './z/numbers/int64.uc.ts'
export { nan, type ZoudNaN } from './z/numbers/nan.uc.ts'
export { number, type ZoudNumber } from './z/numbers/number.uc.ts'
export { uint32, type ZoudUInt32 } from './z/numbers/uint32.uc.ts'
export { uint64, type ZoudUInt64 } from './z/numbers/uint64.uc.ts'

// objects
export { deepPartial, type DeepPartial } from './z/objects/deepPartial.uc.ts'
export { object, looseObject, strictObject, type ZoudObject, type ObjectShape as ObjectArg } from './z/objects/object.uc.ts'
export { record, looseRecord, partialRecord, type ZoudRecord, type RecordArgKey, type RecordArgValue } from './z/objects/record.uc.ts'

// strings
export {
  cidr,
  cidrv4,
  cidrv6,
  hostname,
  hostnamePort,
  ip,
  ipv4,
  ipv4Prefix,
  ipv4Range,
  ipv6,
  ipv6Prefix,
  ipv6Range,
  ipPrefix,
  ipRange,
  port,
  portRange,
  sockaddr,
  sockaddrv4 as sockaddr4,
  sockaddrv6 as sockaddr6,
} from './z/strings/addr.uc.ts'
export { base64, base64url } from './z/strings/base64.uc.ts'
export { creditCard } from './z/strings/creditCard.uc.ts'
export { cuid, cuid2 } from './z/strings/cuid.uc.ts'
export { currencyCode } from './z/strings/currencyCode.uc.ts'
export { e164 } from './z/strings/e164.uc.ts'
export { email } from './z/strings/email.uc.ts'
export { guid } from './z/strings/guid.uc.ts'
export { hash } from './z/strings/hash.uc.ts'
export { hex } from './z/strings/hex.uc.ts'
export { iban } from './z/strings/iban.uc.ts'
export { iso } from './z/strings/iso.uc.ts'
export { json, type ZoudJson } from './z/strings/json.uc.ts'
export { jwt } from './z/strings/jwt.uc.ts'
export { ksuid } from './z/strings/ksuid.uc.ts'
export { mac } from './z/strings/mac.uc.ts'
export { nanoid } from './z/strings/nanoid.uc.ts'
export { string, type ZoudString } from './z/strings/string.uc.ts'
export { stringbool } from './z/strings/stringbool.uc.ts'
export { stringFormat, type ZoudStringFormat } from './z/strings/stringFormat.ts'
export { ulid } from './z/strings/ulid.uc.ts'
export { url, httpUrl } from './z/strings/url.uc.ts'
export { uuid, uuid4, uuid6, uuid7 } from './z/strings/uuid.uc.ts'
export { xid } from './z/strings/xid.uc.ts'

// another
export { any, type ZoudAny } from './z/any.uc.ts'
export { boolean, type ZoudBoolean } from './z/boolean.uc.ts'
export { custom, type ZoudCustom } from './z/custom.uc.ts'
export {
  discriminatedUnion,
  getDiscriminatedOption,
  type ZoudDiscriminatedUnion,
  type DiscriminatedUnionArg,
  type DiscriminatedUnionArgDisc,
} from './z/discriminatedUnion.uc.ts'
export { _enum as enum, type ZoudEnum, type EnumArg } from './z/enum.uc.ts'
export { _function as function, type ZoudFunction, type ZoudFunctionArgInput, type ZoudFunctionArgOutput } from './z/function.uc.ts'
export { lazy, type ZoudLazy } from './z/lazy.uc.ts'
export { literal, type ZoudLiteral, type LiteralArg } from './z/literal.uc.ts'
export { never, type ZoudNever } from './z/never.uc.ts'
export { _null as null, type ZoudNull } from './z/null.uc.ts'
export { parse } from './z/parse.uc.ts'
export { preprocess, type ZoudPreprocess } from './z/preprocess.uc.ts'
export { property } from './z/property.uc.ts'
export { properties } from './z/properties.uc.ts'
export { readonly, type ZoudReadonly } from './z/readonly.uc.ts'
export { safeParse } from './z/safeParse.uc.ts'
export { success, type ZoudSuccess } from './z/success.uc.ts'
export { symbol, type ZoudSymbol } from './z/symbol.uc.ts'
export { toZoud } from './z/toZoud.uc.ts'
export { _undefined as undefined, type ZoudUndefined } from './z/undefined.uc.ts'
export { unknown, type ZoudUnknown } from './z/unknown.uc.ts'
export { validate } from './z/validate.uc.ts'
