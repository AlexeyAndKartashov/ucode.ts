/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand, LiteralUnion, Maybe, ParseInt } from 'loudash.ucode/types'
import { UINT32_MAX, isInteger, isNaN, isNonNullable, isUInt32, parseInt } from 'loudash.ucode'
import { IP4_END, IP4_START, ip4ToNum, isUint32Contiguous, numToIp4 } from './ip.uc.ts'

// raw-types

export type Ip4Prefix4Example = 24
export type Ip6PrefixExample = 64
export type IpPrefixMinExample = 0
export type Ip4PrefixMaxExample = 32
export type Ip6PrefixMaxExample = 128

export type IpPrefixBase = number
export type IpPrefixLike = IpPrefixBase
export type IpPrefixRaw = IpPrefixBase | LiteralUnion<`${Ip4Prefix4Example}`>

// types

export type IpPrefix = Ip4Prefix | Ip6Prefix
export type Ip4Prefix = Brand<UInt32, 'Ip4Prefix' | 'IpPrefixMin'>
export type Ip6Prefix = Brand<UInt32, 'Ip6Prefix' | 'Ip4Prefix' | 'IpPrefixMin'>
export type IpPrefixMinBase = 0
export type IpPrefixMin = Brand<IpPrefixMinBase & UInt32, 'IpPrefixMin'>
export type Ip4PrefixMaxBase = 32
export type Ip4PrefixMax = Brand<Ip4PrefixMaxBase & UInt32, 'Ip4Prefix'>
export type Ip6PrefixMaxBase = 128
export type Ip6PrefixMax = Brand<Ip6PrefixMaxBase & UInt32, 'Ip6Prefix'>

// prettier-ignore
type ParseIpPrefixNum<T extends IpPrefixBase, IpVersion extends 4 | 6 = 4 | 6> =
  T extends IpPrefixMinBase ? IpPrefixMin
    : T extends Ip4PrefixMaxBase ? Ip4PrefixMax
    : T extends Ip6PrefixMaxBase ? Ip6PrefixMax & (IpVersion extends 6 ? unknown : never)
    : T extends Ip4Prefix ? T & (IpVersion extends 4 ? unknown : never)
    : T extends Ip6Prefix ? T & (IpVersion extends 6 ? unknown : never)
    : IpVersion extends 4 ? Ip4Prefix | null
    : IpVersion extends 6 ? Ip6Prefix | null
    : never

// prettier-ignore
type ParseIpPrefixStr<T extends string, IpVersion extends 4 | 6 = 4 | 6> =
  ParseInt<T> extends infer P
    ? P extends IpPrefixBase
      ? ParseIpPrefixNum<P, IpVersion>
      : IpVersion extends 4 ? Ip4Prefix | null
      : IpVersion extends 6 ? Ip6Prefix | null
      : never
    : never

// prettier-ignore
export type ParseIpPrefix<T extends IpPrefixRaw | null | undefined, IpVersion extends 4 | 6 = 4 | 6> =
  T extends null | undefined ? null
  : T extends IpPrefixBase ? ParseIpPrefixNum<T, IpVersion>
  : T extends string ? ParseIpPrefixStr<T, IpVersion>
  : never

// guards

export const IP_PREFIX_MIN = 0 as IpPrefixMin
export const IP4_PREFIX_MAX = 32 as Ip4PrefixMax
export const IP6_PREFIX_MAX = 128 as Ip6PrefixMax

export function isIpPrefix(arg: Maybe<undefined | IpPrefixRaw>): arg is IpPrefix
export function isIpPrefix(arg: unknown): arg is IpPrefix
export function isIpPrefix(arg: unknown): arg is IpPrefix {
  return isInteger(arg) && arg >= IP_PREFIX_MIN && arg <= IP6_PREFIX_MAX
}

export function isIpPrefixLike(arg: Maybe<undefined | IpPrefixRaw>): arg is IpPrefixLike
export function isIpPrefixLike(arg: unknown): arg is IpPrefixLike
export function isIpPrefixLike(arg: unknown): arg is IpPrefixLike {
  return !isNaN(parseInt(arg))
}

export function isIp4Prefix(arg: Maybe<undefined | IpPrefixRaw>): arg is Ip4Prefix
export function isIp4Prefix(arg: unknown): arg is Ip4Prefix
export function isIp4Prefix(arg: unknown): arg is Ip4Prefix {
  return isInteger(arg) && arg >= IP_PREFIX_MIN && arg <= IP4_PREFIX_MAX
}

export function isIp6Prefix(arg: Maybe<undefined | IpPrefixRaw>): arg is Ip6Prefix
export function isIp6Prefix(arg: unknown): arg is Ip6Prefix
export function isIp6Prefix(arg: unknown): arg is Ip6Prefix {
  return isInteger(arg) && arg >= IP_PREFIX_MIN && arg <= IP6_PREFIX_MAX
}

export function isIpPrefixMin(arg: Maybe<undefined | IpPrefixRaw>): arg is IpPrefixMin
export function isIpPrefixMin(arg: unknown): arg is IpPrefixMin
export function isIpPrefixMin(arg: unknown): arg is IpPrefixMin {
  return arg === IP_PREFIX_MIN
}

export function isIp4PrefixMax(arg: Maybe<undefined | IpPrefixRaw>): arg is Ip4PrefixMax
export function isIp4PrefixMax(arg: unknown): arg is Ip4PrefixMax
export function isIp4PrefixMax(arg: unknown): arg is Ip4PrefixMax {
  return arg === IP4_PREFIX_MAX
}

export function isIp6PrefixMax(arg: Maybe<undefined | IpPrefixRaw>): arg is Ip6PrefixMax
export function isIp6PrefixMax(arg: unknown): arg is Ip6PrefixMax
export function isIp6PrefixMax(arg: unknown): arg is Ip6PrefixMax {
  return arg === IP6_PREFIX_MAX
}

export function parseIpPrefix<const P extends Maybe<undefined | IpPrefixRaw>, const I extends 4 | 6>(
  arg: P,
  ipVersion?: Maybe<undefined | I>,
): ParseIpPrefix<P, I>
export function parseIpPrefix(arg: Maybe<undefined | IpPrefixRaw>, ipVersion?: Maybe<undefined | 4 | 6>): IpPrefix | null {
  const prefix = parseInt(arg)

  switch (ipVersion) {
    case 4:
      return isIp4Prefix(prefix) ? prefix : null
    case 6:
      return isIp6Prefix(prefix) ? prefix : null
    default:
      return isIpPrefix(prefix) ? prefix : null
  }
}

// Converters

/**
 * `24` => `4294967040`
 */
export function prefix2netmaskNum<T extends Maybe<undefined | IpPrefixRaw>>(prefix: T): T extends IpPrefixBase ? number : Maybe<number>
export function prefix2netmaskNum(arg: unknown): Maybe<number>
export function prefix2netmaskNum(arg: unknown): Maybe<number> {
  // prettier-ignore
  return isUInt32(arg)
    ? (UINT32_MAX << (IP4_PREFIX_MAX - arg)) & UINT32_MAX
    : null
}

// prettier-ignore
export type Prefix2Netmask<T extends Maybe<undefined | IpPrefixRaw>> =
  T extends null | undefined ? null
  : T extends IpPrefixRaw
    ? ParseInt<T> extends infer P
      ? P extends Ip4Prefix ? IpNetmask
      : P extends IpPrefixMinBase ? IpNetmaskAny
      : P extends Ip4PrefixMaxBase ? IpNetmaskHost
      : P extends Ip6PrefixMaxBase | Ip6Prefix ? null
      : IpNetmask | null
    : never
  : never

/**
 * `24` => `255.255.255.0`
 */
export function prefix2netmask<T extends Maybe<undefined | IpPrefixRaw>>(prefix: T): Prefix2Netmask<T>
export function prefix2netmask(arg: unknown): Maybe<IpNetmask>
export function prefix2netmask(arg: unknown): Maybe<IpNetmask> {
  if (!isIp4Prefix(arg)) return null

  if (arg === IP_PREFIX_MIN) return IP4_START
  if (arg === IP4_PREFIX_MAX) return IP4_END

  const maskNum = prefix2netmaskNum(arg)
  const mask = numToIp4(maskNum)

  return isNonNullable(mask) ? (mask as IpNetmask) : null
}

// prettier-ignore
export type Netmask2Prefix<T extends Maybe<undefined | Ip4Raw | IpArrRaw | number>> =
  T extends null | undefined ? null
  : T extends number ? Ip4Prefix | null
  : T extends Ip4Raw
    ? T extends Ip6StartBase | Ip6EndBase | Ip6Base ? null
    : T extends Ip4StartBase ? IpPrefixMin
    : T extends Ip4EndBase ? Ip4PrefixMax
    : T extends IpNetmask ? Ip4Prefix
    : Ip4Prefix | null
  : T extends IpArrRaw
    ? T extends Ip6StartArrBase | Ip6EndArrBase | Ip6ArrBase ? null
    : T extends Ip4StartArrBase ? IpPrefixMin
    : T extends Ip4EndArrBase ? Ip4PrefixMax
    : T extends IpNetmaskArr ? Ip4Prefix
    : Ip4Prefix | null
  : never

/**
 * `4294967040` (`255.255.255.0`) => `24`
 */
function bitcount(n: number): Ip4Prefix {
  let c = n & UINT32_MAX
  c = ((c >> 1) & 0x55555555) + (c & 0x55555555)
  c = ((c >> 2) & 0x33333333) + (c & 0x33333333)
  c = ((c >> 4) & 0x0f0f0f0f) + (c & 0x0f0f0f0f)
  c = ((c >> 8) & 0x00ff00ff) + (c & 0x00ff00ff)
  c = ((c >> 16) & 0x0000ffff) + (c & 0x0000ffff)
  return c as Ip4Prefix
}

/**
 * `255.255.255.0` / `4294967040` => `24`
 */
export function netmask2prefix<T extends Maybe<undefined | Ip4Raw | IpArrRaw | number>>(ip: T): Netmask2Prefix<T>
export function netmask2prefix(arg: unknown): Maybe<Ip4Prefix>
export function netmask2prefix(arg: unknown): Maybe<Ip4Prefix> {
  const num = ip4ToNum(arg)
  if (!isUInt32(num) || !isUint32Contiguous(num)) return null

  return bitcount(num)

  // return ((num: number | null) => {
  //   return !isUInt32(num) || !isUint32Contiguous(num) ? null : bitcount(num)
  // })(ip4ToNum(arg))
}
