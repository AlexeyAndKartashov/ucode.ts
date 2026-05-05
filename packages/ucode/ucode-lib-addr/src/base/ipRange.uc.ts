import type { LiteralUnion, Maybe, Pretty, SplitBrand, UnwrapTpl } from '@ucode-ts/types'
import { every, isArray, isString } from 'ucode-lib-loudash'
import { compareIps } from '../utils/ip.uc.ts'
import { type ParseIp, isIp4Arr, isIp4Like, isIp6Arr, isIp6Like, parseIp } from './ip.uc.ts'

/**
 * Ip range
 */

// 'like'-types

export type IpRangeExample = Ip4RangeExample | Ip6RangeExample
export type Ip4RangeExample = `${Ip4Example}-${Ip4Example}`
export type Ip6RangeExample = `${Ip6Example}-${Ip6Example}`

export type IpRangeRaw = LiteralUnion<IpRangeExample>
export type Ip4RangeRaw = LiteralUnion<Ip4RangeExample>
export type Ip6RangeRaw = LiteralUnion<Ip6RangeExample>

export type IpRangeArrRaw = readonly IpArrRaw[]

// types
type __Ip4RangeLike = { readonly __ipRangeVersionLike: 4 }
type __Ip6RangeLike = { readonly __ipRangeVersionLike: 6 }

export type __Ip4Range<Base /* , Brand extends object | unknown = unknown */> = Base &
  Pretty<{ readonly __ipRangeVersion: 4 } & __Ip4RangeLike /*  & Brand */>
export type __Ip6Range<Base /* , Brand extends object | unknown = unknown */> = Base &
  Pretty<{ readonly __ipRangeVersion: 6 } & __Ip6RangeLike /*  & Brand */>

export type Ip4RangeArrBase = readonly [Ip4ArrBase, Ip4ArrBase]
export type Ip6RangeArrBase = readonly [Ip6ArrBase, Ip6ArrBase]

export type Ip4RangeLike = `${Ip4Like}-${Ip4Like}` & __Ip4RangeLike
export type Ip6RangeLike = `${Ip6Like}-${Ip6Like}` & __Ip6RangeLike

export type IpRange = Ip4Range | Ip6Range
export type Ip4Range = __Ip4Range<`${Ip4}-${Ip4}`>
export type Ip6Range = __Ip6Range<`${Ip6}-${Ip6}`>

export type IpRangeArr = Ip4RangeArr | Ip6RangeArr
export type Ip4RangeArr = __Ip4Range<readonly [Ip4Arr, Ip4Arr]>
export type Ip6RangeArr = __Ip6Range<readonly [Ip6Arr, Ip6Arr]>

// prettier-ignore
type ExtractIpRangeParts<T extends string> =
  SplitBrand<T> extends [`${infer Start}-${infer End}`, infer Brand]
    ? [UnwrapTpl<Start>, UnwrapTpl<End>, Brand]
    : [string, string, unknown]

// prettier-ignore
export type IpRange2Arr<T extends IpRangeRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends IpRangeRaw
    ? ExtractIpRangeParts<T> extends [infer Start extends string, infer End extends string, infer _Brand]
      ? (Start | End) extends Ip4Base
        ? | __Ip4Range<
              readonly [NonNullable<IpToArr<Start>>, NonNullable<IpToArr<End>>]
              // ,(T extends IpRange ? Brand : unknown)
            >
          | (T extends IpRange ? never : null)
      : (Start | End) extends Ip6Base
        ? | __Ip6Range<
              readonly [NonNullable<IpToArr<Start>>, NonNullable<IpToArr<End>>]
              // ,(T extends IpRange ? Brand : unknown)
            >
          | (T extends IpRange ? never : null)
        : IpRangeArr | null
      : IpRangeArr | null
  : never

// prettier-ignore
export type Arr2IpRange<T extends IpRangeArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends IpRangeArrRaw
    ? SplitBrand<T, Ip4RangeArrBase> extends [infer Range extends Ip4RangeArrBase, infer _Brand]
      ? | __Ip4Range<
            `${NonNullable<ArrToIp<Range[0]>>}-${NonNullable<ArrToIp<Range[1]>>}`
            // ,(T extends IpRangeArr ? Brand : unknown)
          >
        | (T extends IpRangeArr ? never : null)
    : SplitBrand<T, Ip6RangeArrBase> extends [infer Range extends Ip6RangeArrBase, infer _Brand]
      ? | __Ip6Range<
            `${NonNullable<ArrToIp<Range[0]>>}-${NonNullable<ArrToIp<Range[1]>>}`
            // ,(T extends IpRangeArr ? Brand : unknown)
          >
        | (T extends IpRangeArr ? never : null)
      : IpRange | null
  : never

export type ParseIpRange<T extends IpRangeRaw | IpRangeArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends IpRangeRaw ? Arr2IpRange<IpRange2Arr<T>>
  : T extends IpRangeArrRaw ? IpRange2Arr<Arr2IpRange<T>>
  : never

// converters

/** `ip-ip` => `[ipArr, ipArr]` */

export function ipRange2arr<const T extends IpRangeRaw | null | undefined>(arg: T, normalize?: boolean): IpRange2Arr<T>
export function ipRange2arr(arg?: unknown, normalize?: boolean): Maybe<IpRangeArr>
export function ipRange2arr(arg?: unknown, normalize?: boolean): Maybe<IpRangeArr> {
  if (!isString(arg)) return null

  const arr = split(arg, '-')
  if (length(arr) !== 2) return null

  const range = map(arr, iptoarr)
  if (!every(range, isIp4Arr) && !every(range, isIp6Arr)) return null

  const [min, max] = range as Ip4RangeArr

  if (compareIps(min, max) > 0) {
    return normalize ? ([max, min] as Ip4RangeArr) : null
  }

  return [min, max] as IpRangeArr
}

/** `[ipArr, ipArr]` => `ip-ip` */

export function arr2ipRange<const T extends Maybe<undefined | IpRangeArrRaw>>(arg: T, normalize?: boolean): Arr2IpRange<T>
export function arr2ipRange(arg: unknown, normalize?: boolean): Maybe<IpRange>
export function arr2ipRange(arg: unknown, normalize?: boolean): Maybe<IpRange> {
  if (!isArray(arg) || length(arg) !== 2) return null

  if (!every(arg, isIp4Arr) && !every(arg, isIp6Arr)) return null

  const [min, max] = arg as Ip4RangeArr

  if (compareIps(min, max) > 0) {
    return normalize ? (`${arrtoip(max)}-${arrtoip(min)}` as IpRange) : null
  }

  return `${arrtoip(min)}-${arrtoip(max)}` as IpRange
}

export function parseIpRange<const T extends IpRangeRaw | IpRangeArrRaw | null | undefined>(arg: T): ParseIpRange<T>
export function parseIpRange(arg: unknown): Maybe<IpRange | IpRangeArr>
export function parseIpRange(arg: unknown): Maybe<IpRange | IpRangeArr> {
  if (isString(arg)) {
    return arr2ipRange(ipRange2arr(arg, true))
  } else if (isArray(arg)) {
    return ipRange2arr(arr2ipRange(arg, true))
  }
  return null
}

// guards

export function isIpRange(arg: Maybe<undefined | IpRangeRaw>): arg is IpRange
export function isIpRange(arg: Maybe<undefined | IpRangeArrRaw>): arg is IpRangeArr
export function isIpRange(arg: unknown): arg is IpRange | IpRangeArr
export function isIpRange(arg: unknown): arg is IpRange | IpRangeArr {
  if (isString(arg)) {
    return !!ipRange2arr(arg)
  } else if (isArray(arg)) {
    return !!arr2ipRange(arg)
  }
  return false
}

export function isIp4RangeLike(arg: Maybe<undefined | Ip4RangeRaw>): arg is Ip4RangeLike
export function isIp4RangeLike(arg: Maybe<undefined | IpRangeArrRaw>): arg is Ip4RangeArr
export function isIp4RangeLike(arg: unknown): arg is Ip4RangeLike | Ip4RangeArr
export function isIp4RangeLike(arg: unknown): arg is Ip4RangeLike | Ip4RangeArr {
  if (isString(arg)) {
    const arr = split(isString(arg) ? arg : '', '-')
    return length(arr) === 2 && isIp4Like(arr[0]) && isIp4Like(arr[1])
  } else if (isArray(arg)) {
    return length(arg) === 2 && every(arg, isIp4Arr) && compareIps(arg[0] as Ip4Arr, arg[1] as Ip4Arr) <= 0
  }
  return false
}

export function isIp6RangeLike(arg: Maybe<undefined | Ip6RangeRaw>): arg is Ip6RangeLike
export function isIp6RangeLike(arg: Maybe<undefined | IpRangeArrRaw>): arg is Ip6RangeArr
export function isIp6RangeLike(arg: unknown): arg is Ip6RangeLike | Ip6RangeArr
export function isIp6RangeLike(arg: unknown): arg is Ip6RangeLike | Ip6RangeArr {
  if (isString(arg)) {
    const arr = split(isString(arg) ? arg : '', '-')
    return length(arr) === 2 && isIp6Like(arr[0]) && isIp6Like(arr[1])
  } else if (isArray(arg)) {
    return length(arg) === 2 && every(arg, isIp6Arr) && compareIps(arg[0] as Ip6Arr, arg[1] as Ip6Arr) <= 0
  }
  return false
}

export function isIpInRange<I extends Maybe<undefined | IpRaw | IpArrRaw>, ParsedIp extends ParseIp<I>>(
  ip: I,
  range: ParsedIp extends null | undefined ? never
  : ParsedIp extends Ip4 | Ip4Arr ? Ip4Range | Ip4RangeArr
  : ParsedIp extends Ip6 | Ip6Arr ? Ip6Range | Ip6RangeArr
  : IpRange | IpRangeArr,
): ParsedIp extends null ? false : boolean
export function isIpInRange(ip: Maybe<undefined | IpRaw | IpArrRaw>, range: IpRange | IpRangeArr): boolean {
  const ipArr =
    isString(ip) ? iptoarr(ip)
    : isArray(ip) ? parseIp(ip)
    : null
  if (!ipArr) return false

  const rangeArr = isString(range) ? ipRange2arr(range) : range // parseIpRange(range)

  if (isIp4RangeLike(rangeArr) && isIp4Like(ipArr)) {
    const [start, end] = rangeArr
    return compareIps(ipArr, start) >= 0 && compareIps(ipArr, end) <= 0
  }

  if (isIp6RangeLike(rangeArr) && isIp6Like(ipArr)) {
    const [start, end] = rangeArr
    return compareIps(ipArr, start) >= 0 && compareIps(ipArr, end) <= 0
  }

  return false
}
