import type { IsNever, LiteralUnion, Maybe, ParseInt, Pretty, SplitBrand, UnwrapTpl } from '@ucode-ts/types'
import { UINT32_MAX, isArray, isNullable, isNumber, isString } from 'ucode-lib-loudash'
import { compareIps } from '../utils/ip.uc.ts'
import {
  IP6_ARR_LENGTH,
  type ParseNetmask,
  ip4ToNum,
  isIp4Arr,
  isIp4Like,
  isIp6Like,
  isIpLike,
  isIpNetmask,
  isIpNetmaskLike,
  isIpStart,
  numToIp4Arr,
} from './ip.uc.ts'
import {
  IP4_PREFIX_MAX,
  IP6_PREFIX_MAX,
  IP_PREFIX_MIN,
  type Ip4Prefix,
  type Ip4Prefix4Example,
  type Ip4PrefixMax,
  type Ip4PrefixMaxBase,
  type Ip4PrefixMaxExample,
  type Ip6Prefix,
  type Ip6PrefixExample,
  type Ip6PrefixMax,
  type Ip6PrefixMaxBase,
  type Ip6PrefixMaxExample,
  type IpPrefixBase,
  type IpPrefixLike,
  type IpPrefixMin,
  type IpPrefixMinBase,
  type IpPrefixMinExample,
  type ParseIpPrefix,
  isIpPrefixLike,
  netmask2prefix,
  parseIpPrefix,
  prefix2netmaskNum,
} from './ipPrefix.uc.ts'
import { type Ip4RangeArr, type Ip6RangeArr, type IpRangeArr, isIpInRange } from './ipRange.uc.ts'

/*

`ip/prefix`
  - `ip4/prefix`
  - `ip6/prefix`

`ip/mask`
  - `ip4/mask`

host
net
  - host
  - default

*/

export type CidrMaskExample = `${Ip4Example}/${IpNetmaskExample}`
export type CidrMaskNetHostExample = `${Ip4Example}/${IpNetmaskHostExample}`
export type CidrMaskNetDefaultExample = `${Ip4StartExample}/${IpNetmaskAnyExample}`

export type CidrPrefixExample = Cidr4PrefixExample | Cidr6PrefixExample
export type Cidr4PrefixExample = `${Ip4Example}/${Ip4Prefix4Example}`
export type Cidr6PrefixExample = `${Ip6Example}/${Ip6PrefixExample}`

export type CidrPrefixNetHostExample = Cidr4PrefixNetHostExample | Cidr6PrefixNetHostExample
export type Cidr4PrefixNetHostExample = `${Ip4Example}/${Ip4PrefixMaxExample}`
export type Cidr6PrefixNetHostExample = `${Ip6Example}/${Ip6PrefixMaxExample}`

export type CidrPrefixNetDefaultExample = Cidr4PrefixNetDefaultExample | Cidr6PrefixNetDefaultExample
export type Cidr4PrefixNetDefaultExample = `${Ip4StartExample}/${IpPrefixMinExample}`
export type Cidr6PrefixNetDefaultExample = `${Ip6StartExample}/${IpPrefixMinExample}`

// types

export type CidrRaw = CidrMaskRaw | CidrPrefixRaw
export type Cidr4Raw = LiteralUnion<Cidr4PrefixExample | CidrMaskExample>
export type Cidr6Raw = LiteralUnion<Cidr6PrefixExample>

export type CidrMaskRaw = LiteralUnion<CidrMaskExample>
export type CidrPrefixRaw = LiteralUnion<CidrPrefixExample>
export type Cidr4PrefixRaw = LiteralUnion<Cidr4PrefixExample>
export type Cidr6PrefixRaw = LiteralUnion<Cidr6PrefixExample>
// export type CidrArrRaw = ReadonlyArray<IpArrRaw | IpPrefixBase>
export type CidrArrRaw = ReadonlyArray<unknown>

type __Cidr4Like = { readonly __cidrVersionLike: 4 }
type __Cidr6Like = { readonly __cidrVersionLike: 6 }

type __CidrNet = { readonly __cidrNet: true }
type __CidrHost = { readonly __cidrHost: true }
type __CidrFormatMask = { readonly __cidrFormat: 'mask' }
type __CidrFormatPrefix = { readonly __cidrFormat: 'prefix' }

export type __Cidr4<Base, Brand extends object | unknown = unknown> = Base & Pretty<{ readonly __cidrVersion: 4 } & __Cidr4Like & Brand>
export type __Cidr6<Base, Brand extends object | unknown = unknown> = Base & Pretty<{ readonly __cidrVersion: 6 } & __Cidr6Like & Brand>

export type Cidr = CidrMask | CidrPrefix
export type Cidr4 = Cidr4Prefix | CidrMask
export type Cidr6 = Cidr6Prefix
export type CidrHost = CidrMaskHost | CidrPrefixHost
export type CidrNet = CidrMaskNet | CidrPrefixNet
export type CidrNetHost = CidrMaskNetHost | CidrPrefixNetHost
export type CidrNetDefault = CidrMaskNetDefault | CidrPrefixNetDefault

export type CidrArr = CidrMaskArr | CidrPrefixArr
export type Cidr4Arr = Cidr4PrefixArr | CidrMaskArr
export type Cidr6Arr = Cidr6PrefixArr
export type CidrNetArr = CidrMaskNetArr | CidrPrefixNetArr
export type CidrHostArr = CidrMaskHostArr | CidrPrefixHostArr
export type CidrNetHostArr = CidrMaskNetHostArr | CidrPrefixNetHostArr
export type CidrNetDefaultArr = CidrMaskNetDefaultArr | CidrPrefixNetDefaultArr

// mask

export type CidrMaskArrBase = readonly [Ip4ArrBase, Ip4ArrBase]

export type CidrMask = __Cidr4<`${Ip4}/${IpNetmask}`, __CidrFormatMask & (__CidrHost | __CidrNet)>
export type CidrMaskHost = __Cidr4<`${Ip4}/${IpNetmask}`, __CidrFormatMask & __CidrHost>
export type CidrMaskNet = __Cidr4<`${Ip4}/${IpNetmask}`, __CidrFormatMask & __CidrNet>
export type CidrMaskNetHost = __Cidr4<`${Ip4}/${IpNetmaskHost}`, __CidrFormatMask & __CidrNet & __CidrHost>
export type CidrMaskNetDefault = __Cidr4<`${Ip4Start}/${IpNetmaskAny}`, __CidrFormatMask & __CidrNet>

export type CidrMaskArr = __Cidr4<readonly [Ip4Arr, IpNetmaskArr], __CidrFormatMask & (__CidrHost | __CidrNet)>
export type CidrMaskHostArr = __Cidr4<readonly [Ip4Arr, IpNetmaskArr], __CidrFormatMask & __CidrHost>
export type CidrMaskNetArr = __Cidr4<readonly [Ip4Arr, IpNetmaskArr], __CidrFormatMask & __CidrNet>
export type CidrMaskNetHostArr = __Cidr4<readonly [Ip4Arr, IpNetmaskHostArr], __CidrFormatMask & __CidrNet & __CidrHost>
export type CidrMaskNetDefaultArr = __Cidr4<readonly [Ip4StartArr, IpNetmaskAnyArr], __CidrFormatMask & __CidrNet>

// prefix

export type Cidr4PrefixArrBase = readonly [Ip4ArrBase, IpPrefixBase]
export type Cidr6PrefixArrBase = readonly [Ip6ArrBase, IpPrefixBase]

export type CidrPrefix = Cidr4Prefix | Cidr6Prefix
export type Cidr4Prefix = __Cidr4<`${Ip4}/${Ip4Prefix}`, __CidrFormatPrefix & (__CidrHost | __CidrNet)>
export type Cidr6Prefix = __Cidr6<`${Ip6}/${Ip6Prefix}`, __CidrFormatPrefix & (__CidrHost | __CidrNet)>

export type CidrPrefixArr = Cidr4PrefixArr | Cidr6PrefixArr
export type Cidr4PrefixArr = __Cidr4<readonly [Ip4Arr, Ip4Prefix], __CidrFormatPrefix & (__CidrHost | __CidrNet)>
export type Cidr6PrefixArr = __Cidr6<readonly [Ip6Arr, Ip6Prefix], __CidrFormatPrefix & (__CidrHost | __CidrNet)>

// prefix host

export type CidrPrefixHost = Cidr4PrefixHost | Cidr6PrefixHost
export type Cidr4PrefixHost = __Cidr4<`${Ip4}/${Ip4Prefix}`, __CidrFormatPrefix & __CidrHost>
export type Cidr6PrefixHost = __Cidr6<`${Ip6}/${Ip6Prefix}`, __CidrFormatPrefix & __CidrHost>

export type CidrPrefixHostArr = Cidr4PrefixHostArr | Cidr6PrefixHostArr
export type Cidr4PrefixHostArr = __Cidr4<readonly [Ip4Arr, Ip4Prefix], __CidrFormatPrefix & __CidrHost>
export type Cidr6PrefixHostArr = __Cidr6<readonly [Ip6Arr, Ip6Prefix], __CidrFormatPrefix & __CidrHost>

// prefix net

export type CidrPrefixNet = Cidr4PrefixNet | Cidr6PrefixNet
export type CidrPrefixNetHost = Cidr4PrefixNetHost | Cidr6PrefixNetHost
export type CidrPrefixNetDefault = Cidr4PrefixNetDefault | Cidr6PrefixNetDefault

export type CidrPrefixNetArr = Cidr4PrefixNetArr | Cidr6PrefixNetArr
export type CidrPrefixNetHostArr = Cidr4PrefixNetHostArr | Cidr6PrefixNetHostArr
export type CidrPrefixNetDefaultArr = Cidr4PrefixNetDefaultArr | Cidr6PrefixNetDefaultArr

export type Cidr4PrefixNet = __Cidr4<`${Ip4}/${Ip4Prefix}`, __CidrFormatPrefix & __CidrNet>
export type Cidr6PrefixNet = __Cidr6<`${Ip6}/${Ip6Prefix}`, __CidrFormatPrefix & __CidrNet>
export type Cidr4PrefixNetDefault = __Cidr4<`${Ip4Start}/${IpPrefixMin}`, __CidrFormatPrefix & __CidrNet>
export type Cidr6PrefixNetDefault = __Cidr6<`${Ip6Start}/${IpPrefixMin}`, __CidrFormatPrefix & __CidrNet>
export type Cidr4PrefixNetHost = __Cidr4<`${Ip4}/${Ip4PrefixMax}`, __CidrFormatPrefix & __CidrNet & __CidrHost>
export type Cidr6PrefixNetHost = __Cidr6<`${Ip6}/${Ip6PrefixMax}`, __CidrFormatPrefix & __CidrNet & __CidrHost>

export type Cidr4PrefixNetArr = __Cidr4<readonly [Ip4Arr, Ip4Prefix], __CidrFormatPrefix & __CidrNet>
export type Cidr6PrefixNetArr = __Cidr6<readonly [Ip6Arr, Ip6Prefix], __CidrFormatPrefix & __CidrNet>
export type Cidr4PrefixNetDefaultArr = __Cidr4<readonly [Ip4StartArr, IpPrefixMin], __CidrFormatPrefix & __CidrNet>
export type Cidr6PrefixNetDefaultArr = __Cidr6<readonly [Ip6StartArr, IpPrefixMin], __CidrFormatPrefix & __CidrNet>
export type Cidr4PrefixNetHostArr = __Cidr4<readonly [Ip4Arr, Ip4PrefixMax], __CidrFormatPrefix & __CidrNet & __CidrHost>
export type Cidr6PrefixNetHostArr = __Cidr6<readonly [Ip6Arr, Ip6PrefixMax], __CidrFormatPrefix & __CidrNet & __CidrHost>

// prettier-ignore
type ExtractCidrParts<T extends CidrRaw> =
  SplitBrand<T> extends [`${infer IRaw}/${infer MPRaw}`, infer _Brand]
    ? [UnwrapTpl<IRaw>, ParseInt<MPRaw>] extends [infer I, infer MoP]
      ? [I, MoP] extends [Ip4Base, infer Mask extends Ip4Base]
        ? [I, Mask]
      : [I, NonNullable<ParseIpPrefix<(MoP extends IpPrefixBase ? MoP : never), 6>>] extends [Ip6Base, infer Prefix extends IpPrefixBase]
        ? IsNever<Prefix> extends true ? [] : [I, Prefix]
      : [I, NonNullable<ParseIpPrefix<(MoP extends IpPrefixBase ? MoP : never), 4>>] extends [Ip4Base, infer Prefix extends IpPrefixBase]
        ? IsNever<Prefix> extends true ? [] : [I, Prefix]
        : []
      : []
    : []

// prettier-ignore
type ExtractCidrArrParts<T extends CidrArrRaw> =
  SplitBrand<T, CidrMaskArrBase> extends [readonly [infer I extends Ip4ArrBase, infer M extends Ip4ArrBase], infer _Brand]
    ? [I, M]
  : SplitBrand<T, Cidr6PrefixArrBase> extends [infer Parts extends Cidr6PrefixArrBase, infer _Brand]
    ? [Parts[0], NonNullable<ParseIpPrefix<Parts[1], 6>>] extends [infer I extends Ip6ArrBase, infer P extends IpPrefixBase]
      ? IsNever<P> extends true ? [] : [I, P]
      : []
  : SplitBrand<T, Cidr4PrefixArrBase> extends [infer Parts extends Cidr4PrefixArrBase, infer _Brand]
    ? [Parts[0], NonNullable<ParseIpPrefix<Parts[1], 4>>] extends [infer I extends Ip4ArrBase, infer P extends IpPrefixBase]
      ? IsNever<P> extends true ? [] : [I, P]
      : []
  : []

// prettier-ignore
type CidrRole<T extends CidrRaw | CidrArrRaw> = Pretty<
  T extends Cidr
    ? (
        T extends __CidrHost ? __CidrHost & (T extends __CidrNet ? __CidrNet : unknown)
        : T extends __CidrNet ? __CidrNet & (T extends __CidrHost ? __CidrHost : unknown)
        : __CidrNet | __CidrHost
      )
    : (
        T extends `${Ip4 | Ip4Base}/${IpNetmaskHost | IpNetmaskHostBase}` | readonly [Ip4ArrBase, IpNetmaskHostArrBase]
          ? __CidrFormatMask & __CidrNet & __CidrHost
        : T extends `${Ip4Start | Ip4StartBase}/${IpNetmaskAny | IpNetmaskAnyBase}` | readonly [Ip4StartArrBase, IpNetmaskAnyArrBase]
          ? __CidrFormatMask & __CidrNet
        : T extends `${Ip4Start | Ip4StartBase}/${IpPrefixMin | IpPrefixMinBase}` | readonly [Ip4StartArrBase, IpPrefixMinBase]
          ? __CidrFormatPrefix & __CidrNet
        : T extends `${Ip6Start | Ip6StartBase}/${IpPrefixMin | IpPrefixMinBase}` | readonly [Ip6StartArrBase, IpPrefixMinBase]
          ? __CidrFormatPrefix & __CidrNet
        : T extends `${Ip4 | Ip4Base}/${Ip4PrefixMax | Ip4PrefixMaxBase}` | readonly [Ip4ArrBase, Ip4PrefixMaxBase]
          ? __CidrFormatPrefix & __CidrNet & __CidrHost
        : T extends `${Ip6 | Ip6Base}/${Ip6PrefixMax | Ip6PrefixMaxBase}` | readonly [Ip6ArrBase, Ip6PrefixMaxBase]
          ? __CidrFormatPrefix & __CidrNet & __CidrHost
        : __CidrNet | __CidrHost
      )
>

// prettier-ignore
export type Cidr2Arr<T extends CidrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends CidrRaw
    ? ExtractCidrParts<T> extends infer Parts extends [Ip4Base | Ip6Base, Ip4Base | IpPrefixBase]
      ? Parts extends [infer I extends Ip4Base, infer Mask extends Ip4Base]
        ? | __Cidr4<readonly [NonNullable<IpToArr<I>>, NonNullable<IpToArr<ParseNetmask<Mask>>>], __CidrFormatMask & CidrRole<T>>
          | (T extends Cidr | `${Ip4 | Ip4StartBase | Ip4EndBase}/${IpNetmask}` ? never : null)
      : Parts extends [infer I extends Ip4Base, infer Prefix extends IpPrefixBase]
        ? | __Cidr4<readonly [NonNullable<IpToArr<I>>, Prefix], __CidrFormatPrefix & CidrRole<T>>
          | (T extends Cidr | `${Ip4 | Ip4StartBase | Ip4EndBase}/${Ip4Prefix | IpPrefixMinBase | Ip4PrefixMaxBase}` ? never : null)
      : Parts extends [infer I extends Ip6Base, infer Prefix extends IpPrefixBase]
        ? | __Cidr6<readonly [NonNullable<IpToArr<I>>, Prefix], __CidrFormatPrefix & CidrRole<T>>
          | (T extends Cidr | `${Ip6 | Ip6StartBase | Ip6EndBase}/${Ip6Prefix | IpPrefixMinBase | Ip6PrefixMaxBase}` ? never : null)
      : CidrArr | null
    : CidrArr | null
  : never

// prettier-ignore
export type Arr2Cidr<T extends CidrArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends CidrArrRaw
    ? ExtractCidrArrParts<T> extends infer Parts extends [Ip4ArrBase | Ip6ArrBase, Ip4ArrBase | IpPrefixBase]
      ? Parts extends [infer I extends Ip4ArrBase, infer Mask extends Ip4ArrBase]
        ? | __Cidr4<`${NonNullable<ArrToIp<I>>}/${NonNullable<ArrToIp<ParseNetmask<Mask>>>}`, __CidrFormatMask & CidrRole<T>>
          | (T extends CidrArr | readonly [Ip4Arr, IpNetmaskArr] ? never : null)
      : Parts extends [infer I extends Ip4ArrBase, infer Prefix extends IpPrefixBase]
        ? | __Cidr4<`${NonNullable<ArrToIp<I>>}/${Prefix}`, __CidrFormatPrefix & CidrRole<T>>
          | (T extends CidrArr | readonly [Ip4Arr | Ip4StartArrBase | Ip4EndArrBase, Ip4Prefix | IpPrefixMinBase | Ip4PrefixMaxBase] ? never : null)
      : Parts extends [infer I extends Ip6ArrBase, infer Prefix extends IpPrefixBase]
        ? | __Cidr6<`${NonNullable<ArrToIp<I>>}/${Prefix}`, __CidrFormatPrefix & CidrRole<T>>
          | (T extends CidrArr | readonly [Ip6Arr | Ip6StartArrBase | Ip6EndArrBase, Ip6Prefix | IpPrefixMinBase | Ip6PrefixMaxBase] ? never : null)
      : Cidr | null
    : Cidr | null
  : never

// prettier-ignore
export type ParseCidr<T extends CidrRaw | CidrArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends CidrRaw ? Arr2Cidr<Cidr2Arr<T>>
  : T extends CidrArrRaw ? Cidr2Arr<Arr2Cidr<T>>
  : never

// converters

/** `ip/mask` => `[ipArr, mask]` */

export function cidr2arr<const T extends Maybe<undefined | CidrRaw>>(arg: T): Cidr2Arr<T>
export function cidr2arr(arg: unknown): Maybe<CidrArr>
export function cidr2arr(arg: unknown): Maybe<CidrArr> {
  if (!isString(arg)) return null

  const arr = split(arg, '/')
  if (length(arr) !== 2) return null

  const [ipRaw, maskOrPrefixRaw] = arr
  if (!isString(ipRaw) || !isString(maskOrPrefixRaw)) return null

  const ipArr = iptoarr(ipRaw)
  if (isNullable(ipArr)) return null

  if (isIp4Like(ipArr)) {
    const maskOrPrefix = isIp4Like(maskOrPrefixRaw) ? iptoarr(maskOrPrefixRaw) : parseIpPrefix(maskOrPrefixRaw, 4)

    if (isNumber(maskOrPrefix)) return [ipArr, maskOrPrefix] as Cidr4PrefixArr

    if (isIpNetmask(maskOrPrefix)) return [ipArr, maskOrPrefix] as CidrMaskArr

    return null
  }

  if (isIp6Like(ipArr)) {
    const prefix = parseIpPrefix(maskOrPrefixRaw, 6)

    if (isNumber(prefix)) return [ipArr, prefix] as Cidr6PrefixArr
  }

  return null
}

/** `[ipArr, mask]` => `ip/mask` */

export function arr2cidr<const T extends Maybe<undefined | CidrArrRaw>>(arg: T): Arr2Cidr<T>
export function arr2cidr(arg: unknown): Maybe<Cidr>
export function arr2cidr(arg: unknown): Maybe<Cidr> {
  if (!isArray(arg) || length(arg) !== 2) return null

  const [ipArrRaw, maskOrPrefixRaw] = arg
  if (!isArray(ipArrRaw)) return null

  const ip = arrtoip(ipArrRaw)
  if (isNullable(ip)) return null

  if (isIp4Like(ip)) {
    // prettier-ignore
    const maskOrPrefix =
      isNumber(maskOrPrefixRaw)
        ? parseIpPrefix(maskOrPrefixRaw, 4)
        : arrtoip(maskOrPrefixRaw)

    if (isNumber(maskOrPrefix)) return `${ip}/${maskOrPrefix}` as CidrPrefix

    if (isIpNetmask(maskOrPrefix)) return `${ip}/${maskOrPrefix}` as CidrMask

    return null
  }

  if (isIp6Like(ip)) {
    const prefix = isNumber(maskOrPrefixRaw) ? parseIpPrefix(maskOrPrefixRaw, 6) : null

    if (isNumber(prefix)) return `${ip}/${prefix}` as Cidr6Prefix
  }

  return null
}

export function parseCidr<const T extends Maybe<undefined | CidrRaw | CidrArrRaw>>(arg: T): ParseCidr<T>
export function parseCidr(arg: unknown): Maybe<Cidr | CidrArr>
export function parseCidr(arg: unknown): Maybe<Cidr | CidrArr> {
  if (isString(arg)) {
    return arr2cidr(cidr2arr(arg))
  } else if (isArray(arg)) {
    return cidr2arr(arr2cidr(arg))
  }
  return null
}

export function getCidrArr<T extends Maybe<undefined | CidrRaw | CidrArrRaw>>(
  arg: T,
): T extends null | undefined ? null
: T extends CidrRaw ? Cidr2Arr<T>
: ParseCidr<T>
export function getCidrArr(arg: unknown): Maybe<CidrArr>
export function getCidrArr(arg: unknown): Maybe<CidrArr> {
  return (
    isString(arg) ? cidr2arr(arg)
    : isArray(arg) ? parseCidr(arg)
    : null
  )
}

export function isCidr(arg: Maybe<undefined | CidrRaw>): arg is Cidr
export function isCidr(arg: Maybe<undefined | CidrArrRaw>): arg is CidrArr
export function isCidr(arg: unknown): arg is Cidr | CidrArr
export function isCidr(arg: unknown): arg is Cidr | CidrArr {
  if (isString(arg)) {
    return !!cidr2arr(arg)
  } else if (isArray(arg)) {
    return !!arr2cidr(arg)
  }
  return false
}

// Guards

type Cidr4Like = (`${Ip4Like}/${IpPrefixLike}` | `${Ip4Like}/${IpNetmaskLike}`) & __Cidr4Like
type Cidr6Like = `${Ip6Like}/${IpPrefixLike}` & __Cidr6Like

type Cidr4ArrLike = (readonly [Ip4ArrBase, IpPrefixLike] | readonly [Ip4ArrBase, IpNetmaskArrBase]) & __Cidr4Like
type Cidr6ArrLike = readonly [Ip6ArrBase, IpPrefixLike] & __Cidr6Like

type CidrMaskLike = `${Ip4Like}/${IpNetmaskLike}` & Pretty<__CidrFormatMask & __Cidr4Like>
type CidrPrefixLike = (`${Ip4Like}/${IpPrefixLike}` | `${Ip6Like}/${IpPrefixLike}`) & __CidrFormatPrefix

type CidrMaskArrLike = readonly [Ip4ArrBase, IpNetmaskArrBase] & Pretty<__CidrFormatMask & __Cidr4Like>
type CidrPrefixArrLike = (readonly [Ip4ArrBase, IpPrefixLike] | readonly [Ip6ArrBase, IpPrefixLike]) & __CidrFormatPrefix

function splitCidrRaw(arg: unknown) {
  if (isString(arg)) {
    const parts = split(arg, '/')
    if (length(parts) !== 2 || !isString(parts[0]) || !isString(parts[1])) return null

    return [parts[0], parts[1]] as const
  }

  if (isArray(arg)) {
    if (length(arg) !== 2 || !isArray(arg[0]) || !isNumber(arg[1])) return null

    return [arg[0], arg[1]] as const
  }

  return null
}

export function isCidrMaskLike(arg: Maybe<undefined | CidrRaw>): arg is CidrMaskLike
export function isCidrMaskLike(arg: Maybe<undefined | CidrArrRaw>): arg is CidrMaskArrLike
export function isCidrMaskLike(arg: unknown): arg is CidrMaskLike | CidrMaskArrLike
export function isCidrMaskLike(arg: unknown): arg is CidrMaskLike | CidrMaskArrLike {
  const parts = splitCidrRaw(arg)
  if (!parts) return false

  const [ip, maskOrPrefix] = parts

  return isIp4Like(ip) && isIpNetmaskLike(maskOrPrefix)
}

export function isCidrPrefixLike(arg: Maybe<undefined | CidrRaw>): arg is CidrPrefixLike
export function isCidrPrefixLike(arg: Maybe<undefined | CidrArrRaw>): arg is CidrPrefixArrLike
export function isCidrPrefixLike(arg: unknown): arg is CidrPrefixLike | CidrPrefixArrLike
export function isCidrPrefixLike(arg: unknown): arg is CidrPrefixLike | CidrPrefixArrLike {
  const parts = splitCidrRaw(arg)
  if (!parts) return false

  const [ip, maskOrPrefix] = parts

  return isIpLike(ip) && isIpPrefixLike(maskOrPrefix)
}

export function isCidr4Like(arg: Maybe<undefined | CidrRaw>): arg is Cidr4Like
export function isCidr4Like(arg: Maybe<undefined | CidrArrRaw>): arg is Cidr4ArrLike
export function isCidr4Like(arg: unknown): arg is Cidr4Like | Cidr4ArrLike
export function isCidr4Like(arg: unknown): arg is Cidr4Like | Cidr4ArrLike {
  const parts = splitCidrRaw(arg)
  if (!parts) return false

  const [ip, maskOrPrefix] = parts

  return isIp4Like(ip) && (isIpPrefixLike(maskOrPrefix) || isIpNetmaskLike(maskOrPrefix))
}

export function isCidr6Like(arg: Maybe<undefined | CidrRaw>): arg is Cidr6Like
export function isCidr6Like(arg: Maybe<undefined | CidrArrRaw>): arg is Cidr6ArrLike
export function isCidr6Like(arg: unknown): arg is Cidr6Like | Cidr6ArrLike
export function isCidr6Like(arg: unknown): arg is Cidr6Like | Cidr6ArrLike {
  const parts = splitCidrRaw(arg)
  if (!parts) return false

  const [ip, maskOrPrefix] = parts

  return isIp6Like(ip) && isIpPrefixLike(maskOrPrefix)
}

export function getCidrRange(arg: Maybe<undefined | Cidr4 | Cidr4Arr>): Ip4RangeArr
export function getCidrRange(arg: Maybe<undefined | Cidr6 | Cidr6Arr>): Ip6RangeArr
export function getCidrRange(arg: Maybe<undefined | CidrRaw | CidrArrRaw>): Maybe<IpRangeArr>
export function getCidrRange(arg: unknown): Maybe<IpRangeArr>
export function getCidrRange(arg: unknown): Maybe<IpRangeArr> {
  if (!arg) return null

  const cidrArr = getCidrArr(arg)
  if (!cidrArr) return null

  if (isCidr4Like(cidrArr)) {
    const ipArr = cidrArr[0]
    const prefix = isNumber(cidrArr[1]) ? cidrArr[1] : netmask2prefix(cidrArr[1])

    const ipNum = ip4ToNum(ipArr)
    const maskNum = prefix2netmaskNum(prefix)

    const start = ipNum & maskNum
    const end = (start | ~maskNum) & UINT32_MAX

    return [numToIp4Arr(start), numToIp4Arr(end)] as Ip4RangeArr
  }

  if (isCidr6Like(cidrArr)) {
    const ipArr = cidrArr[0]
    const prefix = cidrArr[1]

    const start = [...ipArr] as typeof ipArr
    const end = [...ipArr] as typeof ipArr

    for (let i = 0; i < IP6_ARR_LENGTH; i++) {
      const bitOffset = i * 8
      if (prefix <= bitOffset) {
        start[i] = 0
        end[i] = 255
      } else if (prefix < bitOffset + 8) {
        const bitsInNet = prefix - bitOffset
        const maskNum = (0xff << (8 - bitsInNet)) & 0xff
        start[i] = start[i]! & maskNum
        end[i] = (start[i]! | ~maskNum) & 0xff
      }
    }

    return [start, end] as Ip6RangeArr
  }

  return null
}

export function isCidrHost(arg: Maybe<undefined | CidrRaw>): arg is CidrHost
export function isCidrHost(arg: Maybe<undefined | CidrArrRaw>): arg is CidrHostArr
export function isCidrHost(arg: unknown): arg is CidrHost | CidrHostArr
export function isCidrHost(arg: unknown): arg is CidrHost | CidrHostArr {
  const range = getCidrRange(arg)
  if (!range) return false

  const cidrArr = getCidrArr(arg)
  if (!cidrArr) return false

  const ipArr = cidrArr[0]

  return compareIps(ipArr, range[0]) !== 0 && compareIps(ipArr, range[1]) !== 0 && isIpInRange(ipArr, range)
}

export function isCidrNet(arg: Maybe<undefined | CidrRaw>): arg is CidrNet
export function isCidrNet(arg: Maybe<undefined | CidrArrRaw>): arg is CidrNetArr
export function isCidrNet(arg: unknown): arg is CidrNet | CidrNetArr
export function isCidrNet(arg: unknown): arg is CidrNet | CidrNetArr {
  const range = getCidrRange(arg)
  if (!range) return false

  const cidrArr = getCidrArr(arg)
  if (!cidrArr) return false

  const ipArr = cidrArr[0]

  return compareIps(ipArr, range[0]) === 0
}

export function isCidrNetHost(arg: Maybe<undefined | CidrRaw>): arg is CidrNetHost
export function isCidrNetHost(arg: Maybe<undefined | CidrArrRaw>): arg is CidrNetHostArr
export function isCidrNetHost(arg: unknown): arg is CidrNetHost | CidrNetHostArr
export function isCidrNetHost(arg: unknown): arg is CidrNetHost | CidrNetHostArr {
  const cidrArr = getCidrArr(arg)
  if (!cidrArr) return false

  const [ipArr, maskOrPrefix] = cidrArr
  const prefix = isNumber(maskOrPrefix) ? maskOrPrefix : netmask2prefix(maskOrPrefix)

  return isIp4Arr(ipArr) ? prefix === IP4_PREFIX_MAX : prefix === IP6_PREFIX_MAX
}

export function isCidrNetDefault(arg: Maybe<undefined | CidrRaw>): arg is CidrNetDefault
export function isCidrNetDefault(arg: Maybe<undefined | CidrArrRaw>): arg is CidrNetDefaultArr
export function isCidrNetDefault(arg: unknown): arg is CidrNetDefault | CidrNetDefaultArr
export function isCidrNetDefault(arg: unknown): arg is CidrNetDefault | CidrNetDefaultArr {
  const cidrArr = getCidrArr(arg)
  if (!cidrArr) return false

  const [ipArr, maskOrPrefix] = cidrArr
  const prefix = isNumber(maskOrPrefix) ? maskOrPrefix : netmask2prefix(maskOrPrefix)

  return prefix === IP_PREFIX_MIN && isIpStart(ipArr)
}
