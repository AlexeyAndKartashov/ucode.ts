import type { JoinBrand, Maybe } from '@ucode-ts/types'
import { UINT32_MAX, type Uint32, includes, isArray, isNumber, isString, isUint32 } from 'ucode-lib-loudash'

export type ParseIp<T extends IpRaw | IpArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends IpRaw ? ArrToIp<IpToArr<T>>
  : T extends IpArrRaw ? IpToArr<ArrToIp<T>>
  : never

export function parseIp<const T extends Maybe<undefined | IpRaw | IpArrRaw>>(arg: T): ParseIp<T>
export function parseIp(arg: unknown): Maybe<Ip | IpArr>
export function parseIp(arg: unknown): Maybe<Ip | IpArr> {
  if (isString(arg)) {
    return arrtoip(iptoarr(arg))
  } else if (isArray(arg)) {
    return iptoarr(arrtoip(arg))
  }
  return null
}

export function getIpArr<T extends Maybe<undefined | IpRaw | IpArrRaw>>(
  arg: T,
): T extends null | undefined ? null
: T extends IpRaw ? IpToArr<T>
: ParseIp<T>
export function getIpArr(arg: unknown): Maybe<IpArr>
export function getIpArr(arg: unknown): Maybe<IpArr> {
  return (
    isString(arg) ? iptoarr(arg)
    : isArray(arg) ? parseIp(arg)
    : null
  )
}

export const IP4_ARR_LENGTH = 4
export const IP6_ARR_LENGTH = 16

export function isIp(arg: Maybe<undefined | IpRaw>): arg is Ip
export function isIp(arg: Maybe<undefined | IpArrRaw>): arg is IpArr
export function isIp(arg: unknown): arg is Ip | IpArr
export function isIp(arg: unknown): arg is Ip | IpArr {
  if (isString(arg)) {
    return !!iptoarr(arg)
  } else if (isArray(arg)) {
    return !!arrtoip(arg)
  }
  return false
}

export function isIpArr(arg: Maybe<undefined | IpArrRaw>, checkLength?: Maybe<typeof IP4_ARR_LENGTH | typeof IP6_ARR_LENGTH>): arg is IpArr
export function isIpArr(arg: unknown, checkLength?: Maybe<typeof IP4_ARR_LENGTH | typeof IP6_ARR_LENGTH>): arg is IpArr
export function isIpArr(arg: unknown, checkLength?: Maybe<typeof IP4_ARR_LENGTH | typeof IP6_ARR_LENGTH>): arg is IpArr {
  if (!arg || !isArray(arg)) return false

  const len = length(arg)
  if (isNumber(checkLength)) {
    if (len !== checkLength) return false
  } else {
    if (len !== IP4_ARR_LENGTH && len !== IP6_ARR_LENGTH) return false
  }

  for (const num of arg) {
    if (!isUint32(num) || num > 255) return false
  }

  return true
}

export function isIp4Arr(arg: Maybe<undefined | IpArrRaw>): arg is Ip4Arr
export function isIp4Arr(arg: unknown): arg is Ip4Arr
export function isIp4Arr(arg: unknown): arg is Ip4Arr {
  return isIpArr(arg, IP4_ARR_LENGTH)
}

export function isIp6Arr(arg: Maybe<undefined | IpArrRaw>): arg is Ip6Arr
export function isIp6Arr(arg: unknown): arg is Ip6Arr
export function isIp6Arr(arg: unknown): arg is Ip6Arr {
  return isIpArr(arg, IP6_ARR_LENGTH)
}

const ip4LikeRe = /^(\d{1,3}\.){3}\d{1,3}$/

export function isIp4Like(arg: Maybe<undefined | Ip4Raw>): arg is Ip4Like
export function isIp4Like(arg: Maybe<undefined | IpArrRaw>): arg is Ip4Arr
export function isIp4Like(arg: unknown): arg is Ip4Like | Ip4Arr
export function isIp4Like(arg: unknown): arg is Ip4Like | Ip4Arr {
  if (isString(arg)) {
    return !!match(arg, ip4LikeRe)
  } else if (isArray(arg)) {
    return isIp4Arr(arg)
  }
  return false
}

const ip6LikeRe = /^([0-9a-fA-F]{0,4}:){1,7}[0-9a-fA-F]{0,4}((:[0-9a-fA-F]{1,4})|(\.[0-9.]{7,15}))?$/

export function isIp6Like(arg: Maybe<undefined | Ip6Raw>): arg is Ip6Like
export function isIp6Like(arg: Maybe<undefined | IpArrRaw>): arg is Ip6Arr
export function isIp6Like(arg: unknown): arg is Ip6Like | Ip6Arr
export function isIp6Like(arg: unknown): arg is Ip6Like | Ip6Arr {
  if (isString(arg)) {
    return !!match(arg, ip6LikeRe)
  } else if (isArray(arg)) {
    return isIp6Arr(arg)
  }
  return false
}

export function isIpLike(arg: Maybe<undefined | Ip4Raw>): arg is Ip4Like
export function isIpLike(arg: Maybe<undefined | Ip6Raw>): arg is Ip6Like
export function isIpLike(arg: Maybe<undefined | IpArrRaw>): arg is IpArr
export function isIpLike(arg: unknown): arg is Ip4Like | Ip6Like | IpArr
export function isIpLike(arg: unknown): arg is Ip4Like | Ip6Like | IpArr {
  if (isString(arg)) {
    return includes(arg, ':') ? isIp6Like(arg) : isIp4Like(arg)
  } else if (isArray(arg)) {
    return isIpArr(arg)
  }
  return false
}

// Start/End

export const IP4_START = '0.0.0.0' as Ip4Start
export const IP4_START_ARR = [0, 0, 0, 0] as Ip4StartArr
export const IP4_END = '255.255.255.255' as Ip4End
export const IP4_END_ARR = [255, 255, 255, 255] as Ip4EndArr
export const IP6_START = '::' as Ip6Start
export const IP6_START_ARR = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] as Ip6StartArr
export const IP6_END = 'ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff' as Ip6End
export const IP6_END_ARR = [255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255] as Ip6EndArr

export function isIpStart(ip: Maybe<undefined | IpStartRaw>): ip is IpStart
export function isIpStart(ip: Maybe<undefined | IpStartArrRaw>): ip is IpStartArr
export function isIpStart(ip: unknown): ip is IpStart | IpStartArr
export function isIpStart(ip: unknown): ip is IpStart | IpStartArr {
  if (isString(ip)) {
    return ip === IP4_START || ip === IP6_START
  } else if (isArray(ip)) {
    const len = length(ip)
    if (len !== IP4_ARR_LENGTH && len !== IP6_ARR_LENGTH) return false

    for (const num of ip) {
      if (num !== 0) return false
    }
    return true
  }

  return false
}

export function isIpEnd(ip: Maybe<undefined | IpEndRaw>): ip is IpEnd
export function isIpEnd(ip: Maybe<undefined | IpEndArrRaw>): ip is IpEndArr
export function isIpEnd(ip: unknown): ip is IpEnd | IpEndArr
export function isIpEnd(ip: unknown): ip is IpEnd | IpEndArr {
  if (isString(ip)) {
    return ip === IP4_END || ip === IP6_END
  } else if (isArray(ip)) {
    const len = length(ip)
    if (len !== IP4_ARR_LENGTH && len !== IP6_ARR_LENGTH) return false

    for (const num of ip) {
      if (num !== 255) return false
    }
    return true
  }

  return false
}

// Ip number

export const IP4_MIN_NUM: number = 0
export const IP4_MAX_NUM: number = UINT32_MAX

/**
 * Check argument as being contiguous upper bits (and yes,
 * `0` doesn't have any discontiguous bits).
 */
export function isUint32Contiguous(num: number): boolean {
  if (!isUint32(num)) return false

  if (num === 0 || num === UINT32_MAX) return true

  const y = ~num & UINT32_MAX
  const z = (y + 1) & UINT32_MAX
  return (z & y) === 0
}

/**
 * Ip string (dotted quad) to number (uint32)
 */
export function ip4ToNum<const T extends Maybe<undefined | Ip4Raw | IpArrRaw | number>>(
  ip: T,
): T extends Ip4 | Ip4Arr | Uint32 ? Uint32
: T extends null | undefined ? null
: Maybe<Uint32>
export function ip4ToNum(ip: unknown): Maybe<number>
export function ip4ToNum(ip: unknown): Maybe<number> {
  if (!ip) return null

  if (isNumber(ip)) {
    return isUint32(ip) ? ip : null
  }

  // prettier-ignore
  const ipArr = getIpArr(ip)
  if (!ipArr || !isIp4Arr(ipArr)) return null

  let res = 0
  for (const d of ipArr) {
    res = (res << 8) | d
  }

  return res
}

/**
 * Number (uint32) to ip array
 */
export function numToIp4Arr<const T extends Maybe<undefined | number>>(
  arg: T,
): T extends Uint32 ? Ip4Arr
: T extends null | undefined ? null
: Maybe<Ip4Arr>
export function numToIp4Arr(arg: unknown): Maybe<Ip4Arr>
export function numToIp4Arr(arg: unknown): Maybe<Ip4Arr> {
  if (!isUint32(arg)) return null

  return [(arg >> 24) & 0xff, (arg >> 16) & 0xff, (arg >> 8) & 0xff, arg & 0xff] as Ip4Arr
}

/**
 * Number (uint32) to ip string (dotted quad)
 */
export function numToIp4<const T extends Maybe<undefined | number>>(
  arg: T,
): T extends Uint32 ? Ip4
: T extends null | undefined ? null
: Maybe<Ip4>
export function numToIp4(arg: unknown): Maybe<Ip4>
export function numToIp4(arg: unknown): Maybe<Ip4> {
  if (!isUint32(arg)) return null

  const val = numToIp4Arr(arg)
  return val ? arrtoip(val) : null
}

// Netmask

// prettier-ignore
export type ParseNetmask<T extends IpRaw | IpArrRaw | null | undefined> =
  T extends null | undefined ? null
  : ParseIp<T> extends infer I
    ? I extends IpNetmask | IpNetmaskArr ? I
    : I extends Ip4 | Ip4Arr ? JoinBrand<I, Ip4Base | Ip4ArrBase, __IpNetmask> | null
    : I extends Ip6 | Ip6Arr ? null
    : I extends IpRaw ? IpNetmask | null
    : I extends IpArrRaw ? IpNetmaskArr | null
    : never
  : never

export function isIpNetmaskLike(arg: Maybe<undefined | IpNetMaskRaw>): arg is IpNetmaskLike
export function isIpNetmaskLike(arg: Maybe<undefined | IpNetMaskArrRaw>): arg is IpNetmaskArr
export function isIpNetmaskLike(arg: unknown): arg is IpNetmask | IpNetmaskArr
export function isIpNetmaskLike(arg: unknown): arg is IpNetmask | IpNetmaskArr {
  return isIp4Like(arg)
}

export function isIpNetmask(arg: Maybe<undefined | IpNetMaskRaw>): arg is IpNetmask
export function isIpNetmask(arg: Maybe<undefined | IpNetMaskArrRaw>): arg is IpNetmaskArr
export function isIpNetmask(arg: unknown): arg is IpNetmask | IpNetmaskArr
export function isIpNetmask(arg: unknown): arg is IpNetmask | IpNetmaskArr {
  const num = ip4ToNum(arg)

  return isUint32(num) ? isUint32Contiguous(num) : false
}

export function parseIpNetmask<const T extends Maybe<undefined | IpRaw | IpArrRaw>>(arg: T): ParseNetmask<T>
export function parseIpNetmask(arg: unknown): Maybe<IpNetmask | IpNetmaskArr>
export function parseIpNetmask(arg: unknown): Maybe<IpNetmask | IpNetmaskArr> {
  const ip = parseIp(arg)
  return isIpNetmask(ip) ? ip : null
}

export function isIpNetmaskAny(mask: Maybe<undefined | IpNetMaskRaw<IpNetmaskAnyExample>>): mask is IpNetmaskAny
export function isIpNetmaskAny(mask: Maybe<undefined | IpNetMaskArrRaw>): mask is IpNetmaskAnyArr
export function isIpNetmaskAny(mask: unknown): mask is IpNetmaskAny | IpNetmaskAnyArr
export function isIpNetmaskAny(mask: unknown): mask is IpNetmaskAny | IpNetmaskAnyArr {
  return ip4ToNum(mask) === IP4_MIN_NUM
}

export function isIpNetmaskHost(arg: Maybe<undefined | IpNetMaskRaw<IpNetmaskHostExample>>): arg is IpNetmaskHost
export function isIpNetmaskHost(arg: Maybe<undefined | IpNetMaskArrRaw>): arg is IpNetmaskHostArr
export function isIpNetmaskHost(arg: unknown): arg is IpNetmaskHost | IpNetmaskHostArr
export function isIpNetmaskHost(arg: unknown): arg is IpNetmaskHost | IpNetmaskHostArr {
  return ip4ToNum(arg) === IP4_MAX_NUM
}

// Misc

const D_10_0_0_0 = 0x0a000000
const D_10_255_255_255 = 0x0affffff
const D_172_16_0_0 = 0xac100000
const D_172_31_255_255 = 0xac1fffff
const D_192_168_0_0 = 0xc0a80000
const D_192_168_255_255 = 0xc0a8ffff

export type Ip4RFC1918 = __Ip4<Ip4Base, { readonly __ip4RFC1918: true }>
export type Ip4RFC1918Arr = __Ip4<Ip4ArrBase, { readonly __ip4RFC1918: true }>

/**
 * RFC 1918 - Address Allocation for Private Internets
 */
export function isIp4RFC1918(ip: Maybe<undefined | Ip4Raw>): ip is Ip4RFC1918
export function isIp4RFC1918(ip: Maybe<undefined | IpArrRaw>): ip is Ip4RFC1918Arr
export function isIp4RFC1918(ip: unknown): ip is Ip4RFC1918 | Ip4RFC1918Arr
export function isIp4RFC1918(ip: unknown): ip is Ip4RFC1918 | Ip4RFC1918Arr {
  const n = ip4ToNum(ip)
  if (!n) return false

  return (
    (n >= D_10_0_0_0 && n <= D_10_255_255_255) ||
    (n >= D_172_16_0_0 && n <= D_172_31_255_255) ||
    (n >= D_192_168_0_0 && n <= D_192_168_255_255)
  )
}

const D_169_254_0_0 = 0xa9fe0000
const D_169_254_255_255 = 0xa9feffff

export type Ip4RFC3927 = __Ip4<Ip4Base, { readonly __ip4RFC3927: true }>
export type Ip4RFC3927Arr = __Ip4<Ip4ArrBase, { readonly __ip4RFC3927: true }>

/**
 * RFC 3927 - Dynamic Configuration of IPv4 Link-Local Addresses
 */
export function isIp4RFC3927(ip: Maybe<undefined | Ip4Raw>): ip is Ip4RFC3927
export function isIp4RFC3927(ip: Maybe<undefined | IpArrRaw>): ip is Ip4RFC3927Arr
export function isIp4RFC3927(ip: unknown): ip is Ip4RFC3927 | Ip4RFC3927Arr
export function isIp4RFC3927(ip: unknown): ip is Ip4RFC3927 | Ip4RFC3927Arr {
  const n = ip4ToNum(ip)
  if (!n) return false

  return n >= D_169_254_0_0 && n <= D_169_254_255_255
}

const D_127_0_0_0 = 0x7f000000
const D_127_255_255_255 = 0x7fffffff

export type Ip4Loopback = __Ip4<`127.${number}.${number}.${number}`, { readonly __ip4Loopback: true }>
export type Ip4LoopbackArr = __Ip4<readonly [127, number, number, number], { readonly __ip4Loopback: true }>

export function isIp4Loopback(ip: Maybe<undefined | Ip4Raw>): ip is Ip4Loopback
export function isIp4Loopback(ip: Maybe<undefined | IpArrRaw>): ip is Ip4LoopbackArr
export function isIp4Loopback(ip: unknown): ip is Ip4Loopback | Ip4LoopbackArr
export function isIp4Loopback(ip: unknown): ip is Ip4Loopback | Ip4LoopbackArr {
  const n = ip4ToNum(ip)
  if (!n) return false

  return n >= D_127_0_0_0 && n <= D_127_255_255_255
}

const D_224_0_0_0 = 0xe0000000
const D_239_255_255_255 = 0xefffffff

export type Ip4Multicast = __Ip4<Ip4Base, { readonly __ip4Multicast: true }>
export type Ip4MulticastArr = __Ip4<Ip4ArrBase, { readonly __ip4Multicast: true }>

export function isIp4Multicast(ip: Maybe<undefined | Ip4Raw>): ip is Ip4Multicast
export function isIp4Multicast(ip: Maybe<undefined | IpArrRaw>): ip is Ip4MulticastArr
export function isIp4Multicast(ip: unknown): ip is Ip4Multicast | Ip4MulticastArr
export function isIp4Multicast(ip: unknown): ip is Ip4Multicast | Ip4MulticastArr {
  const n = ip4ToNum(ip)
  if (!n) return false

  return n >= D_224_0_0_0 && n <= D_239_255_255_255
}

export type Ip6LinkLocal = __Ip6<Ip6Base, { readonly __ip6LinkLocal: true }>
export type Ip6LinkLocalArr = __Ip6<Ip6ArrBase, { readonly __ip6LinkLocal: true }>

/** fe80::/10 */
export function isIp6LinkLocal(ip: Maybe<undefined | Ip6Raw>): ip is Ip6LinkLocal
export function isIp6LinkLocal(ip: Maybe<undefined | IpArrRaw>): ip is Ip6LinkLocalArr
export function isIp6LinkLocal(ip: unknown): ip is Ip6LinkLocal | Ip6LinkLocalArr
export function isIp6LinkLocal(ip: unknown): ip is Ip6LinkLocal | Ip6LinkLocalArr {
  const ipArr = getIpArr(ip)
  if (!ipArr) return false

  return ipArr[0] === 0xfe && (ipArr[1] & 0xc0) === 0x80
}

export type Ip6Ula = __Ip6<Ip6Base, { readonly __ip6Ula: true }>
export type Ip6UlaArr = __Ip6<Ip6ArrBase, { readonly __ip6Ula: true }>

/** fc00::/7 (includes fd00::/8) */
export function isIp6Ula(ip: Maybe<undefined | Ip6Raw>): ip is Ip6Ula
export function isIp6Ula(ip: Maybe<undefined | IpArrRaw>): ip is Ip6UlaArr
export function isIp6Ula(ip: unknown): ip is Ip6Ula | Ip6UlaArr
export function isIp6Ula(ip: unknown): ip is Ip6Ula | Ip6UlaArr {
  const ipArr = getIpArr(ip)
  if (!ipArr) return false

  return (ipArr[0] & 0xfe) === 0xfc
}
