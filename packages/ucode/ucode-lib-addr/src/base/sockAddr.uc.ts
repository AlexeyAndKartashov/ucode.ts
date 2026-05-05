import type { LiteralUnion, Maybe, ParseInt, Pretty, SplitBrand } from '@ucode-ts/types'
import { includes, isArray, isString, parseInt, startsWith } from 'ucode-lib-loudash'
import { isIp4Arr, isIp4Like, isIp6Arr, isIp6Like, isIpArr, isIpStart } from './ip.uc.ts'
import { type ParsePort, type Port, type PortBase, type PortExample, type PortRaw, isPort } from './port.uc.ts'

/**
 * Ip with port
 */

// raw-types

export type SockAddrExample = SockAddr4Example | SockAddr6Example
export type SockAddrRaw = LiteralUnion<SockAddrExample>

export type SockAddr4Example = `${Ip4Example}:${PortExample}`
export type SockAddr4Raw = LiteralUnion<SockAddr4Example>

export type SockAddr6Example = `[${Ip6Example}]:${PortExample}`
export type SockAddr6Raw = LiteralUnion<SockAddr6Example>

export type SockAddrAnyExample = SockAddr4AnyExample | SockAddr6AnyExample
export type SockAddr4AnyExample = `${Ip4StartExample}:${PortExample}`
export type SockAddr6AnyExample = `[${Ip6StartExample}]:${PortExample}`

export type SockAddrAnyRaw = LiteralUnion<SockAddrAnyExample>
export type SockAddr4AnyRaw = LiteralUnion<SockAddr4AnyExample>
export type SockAddr6AnyRaw = LiteralUnion<SockAddr6AnyExample>

export type SockAddrArrRaw = ReadonlyArray<IpArrRaw | PortRaw>

// types

type __SockAddr4Like = { readonly __sockAddrLike: 4 }
type __SockAddr6Like = { readonly __sockAddrLike: 6 }

export type __SockAddr4<Base, Brand extends object | unknown = unknown> = Base &
  Pretty<{ readonly __sockAddr: 4 } & __SockAddr4Like & Brand>
export type __SockAddr6<Base, Brand extends object | unknown = unknown> = Base &
  Pretty<{ readonly __sockAddr: 6 } & __SockAddr6Like & Brand>

type SockAddr4Str<I extends Ip4Base = Ip4Base, P extends PortBase = PortBase> = `${I}:${P}`
type SockAddr6Str<I extends Ip6Base = Ip6Base, P extends PortBase = PortBase> = `[${I}]:${P}`

export type SockAddr4Like = SockAddr4Str<Ip4Like, PortBase> & __SockAddr4Like
export type SockAddr6Like = SockAddr6Str<Ip6Like, PortBase> & __SockAddr6Like

type SockAddr4ArrBase = readonly [Ip4ArrBase, PortBase]
type SockAddr6ArrBase = readonly [Ip6ArrBase, PortBase]

export type SockAddr = SockAddr4 | SockAddr6
export type SockAddrAny = SockAddr4Any | SockAddr6Any

export type SockAddr4 = __SockAddr4<SockAddr4Str<Ip4, Port>>
export type SockAddr4Any = __SockAddr4<SockAddr4Str<Ip4Start, Port>>
export type SockAddr6 = __SockAddr6<SockAddr6Str<Ip6, Port>>
export type SockAddr6Any = __SockAddr6<SockAddr6Str<Ip6Start, Port>>

export type SockAddrArr = SockAddr4Arr | SockAddr6Arr
export type SockAddrAnyArr = SockAddr4AnyArr | SockAddr6AnyArr

export type SockAddr4Arr = __SockAddr4<readonly [Ip4Arr, Port]>
export type SockAddr4AnyArr = __SockAddr4<readonly [Ip4StartArr, Port]>
export type SockAddr6Arr = __SockAddr6<readonly [Ip6Arr, Port]>
export type SockAddr6AnyArr = __SockAddr6<readonly [Ip6StartArr, Port]>

// prettier-ignore
type ExtractSockAddrParts<T extends string> =
  SplitBrand<T> extends [infer Addr, infer _Brand]
    ? Addr extends `[${infer I extends Ip6Base}]:${infer P}` ? [I, ParseInt<P>]
      : Addr extends `${infer I extends Ip4Base}:${infer P}` ? [I, ParseInt<P>]
      : []
    : []

// prettier-ignore
export type SockAddr2Arr<T extends SockAddrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends SockAddrRaw
    ? ExtractSockAddrParts<T> extends infer Addr
      ? Addr extends [infer I extends Ip4Base, infer P extends PortBase]
        ? | __SockAddr4<
              readonly [NonNullable<IpToArr<I>>, NonNullable<ParsePort<P>>]
            >
          | (T extends SockAddr ? never : null)
      : Addr extends [infer I extends Ip6Base, infer P extends PortBase]
        ? | __SockAddr6<
              readonly [NonNullable<IpToArr<I>>, NonNullable<ParsePort<P>>]
            >
          | (T extends SockAddr ? never : null)
      : SockAddrArr | null
    : never
  : never

// prettier-ignore
export type Arr2SockAddr<T extends SockAddrArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends SockAddrArrRaw
    ? SplitBrand<T, SockAddr4ArrBase> extends [infer SA extends SockAddr4ArrBase, infer _Brand]
      ? | __SockAddr4<
            SockAddr4Str<
              NonNullable<ArrToIp<SA[0]>>,
              NonNullable<ParsePort<SA[1]>>
            >
          >
        | (T extends SockAddrArr ? never : null)
    : SplitBrand<T, SockAddr6ArrBase> extends [infer SA extends SockAddr6ArrBase, infer _Brand]
      ? | __SockAddr6<
            SockAddr6Str<
              NonNullable<ArrToIp<SA[0]>>,
              NonNullable<ParsePort<SA[1]>>
            >
          >
        | (T extends SockAddrArr ? never : null)
    : SockAddr | null
  : never

export type ParseSockAddr<T extends SockAddrRaw | SockAddrArrRaw | null | undefined> =
  T extends null | undefined ? null
  : T extends SockAddrRaw ? Arr2SockAddr<SockAddr2Arr<T>>
  : T extends SockAddrArrRaw ? SockAddr2Arr<Arr2SockAddr<T>>
  : never

// converters

function splitSockAddrRaw(arg: Maybe<undefined | SockAddrRaw>): Maybe<string[]> {
  if (!arg) return null

  const isMaybeIp6 = startsWith(arg, '[')

  // prettier-ignore
  const parts = isMaybeIp6
    ? split(ltrim(arg, '['), ']:')
    : split(arg, ':')

  return length(parts) === 2 && (!isMaybeIp6 || includes(parts[0], ':')) ? parts : null
}

/** `ip:port` => `[ipArr, port]` */

export function sockAddr2arr<const T extends Maybe<undefined | SockAddrRaw>>(arg: T): SockAddr2Arr<T>
export function sockAddr2arr(arg: unknown): Maybe<SockAddrArr>
export function sockAddr2arr(arg: unknown): Maybe<SockAddrArr> {
  if (!isString(arg)) return null

  const parts = splitSockAddrRaw(arg)
  if (!parts) return null

  const ipArr = iptoarr(parts[0])
  const port = parseInt(parts[1])

  return isIpArr(ipArr) && isPort(port) ? ([ipArr, port] as SockAddrArr) : null
}

/** `[ipArr, port]` => `ip:port` */

export function arr2sockAddr<const T extends Maybe<undefined | SockAddrArrRaw>>(arg: T): Arr2SockAddr<T>
export function arr2sockAddr(arg: unknown): Maybe<SockAddr>
export function arr2sockAddr(arg: unknown): Maybe<SockAddr> {
  if (!isArray(arg) || length(arg) !== 2) return null

  const [ipArr, port] = arg

  if (!isPort(port)) return null

  const ip = isArray(ipArr) ? arrtoip(ipArr) : null
  if (!ip) return null

  // prettier-ignore
  return join(':', [
    isIp6Like(ip) ? `[${ip}]` : ip,
    port
  ]) as SockAddr
}

export function parseSockAddr<const T extends SockAddrRaw | SockAddrArrRaw | null | undefined>(arg: T): ParseSockAddr<T>
export function parseSockAddr(arg: unknown): Maybe<SockAddr | SockAddrArr>
export function parseSockAddr(arg: unknown): Maybe<SockAddr | SockAddrArr> {
  if (isString(arg)) {
    return arr2sockAddr(sockAddr2arr(arg))
  } else if (isArray(arg)) {
    return sockAddr2arr(arr2sockAddr(arg))
  }
  return null
}

// guards

export function isSockAddr(arg: Maybe<undefined | SockAddrRaw>): arg is SockAddr
export function isSockAddr(arg: Maybe<undefined | SockAddrArrRaw>): arg is SockAddrArr
export function isSockAddr(arg: unknown): arg is SockAddr | SockAddrArr
export function isSockAddr(arg: unknown): arg is SockAddr | SockAddrArr {
  if (isString(arg)) {
    return !!sockAddr2arr(arg)
  } else if (isArray(arg)) {
    return !!arr2sockAddr(arg)
  }
  return false
}

export function isSockAddr4Like(arg: Maybe<undefined | SockAddrRaw>): arg is SockAddr4Like
export function isSockAddr4Like(arg: Maybe<undefined | SockAddrArrRaw>): arg is SockAddr4Arr
export function isSockAddr4Like(arg: unknown): arg is SockAddr4Like | SockAddr4Arr
export function isSockAddr4Like(arg: unknown): arg is SockAddr4Like | SockAddr4Arr {
  if (isString(arg)) {
    const parts = splitSockAddrRaw(arg)
    return !!parts && isIp4Like(parts[0]) && isPort(parseInt(parts[1]))
  } else if (isArray(arg)) {
    return isArray(arg[0]) && isIp4Arr(arg[0]) && !isArray(arg[1]) && isPort(parseInt(arg[1]))
  }

  return false
}

export function isSockAddr6Like(arg: Maybe<undefined | SockAddrRaw>): arg is SockAddr6Like
export function isSockAddr6Like(arg: Maybe<undefined | SockAddrArrRaw>): arg is SockAddr6Arr
export function isSockAddr6Like(arg: unknown): arg is SockAddr6Like | SockAddr6Arr
export function isSockAddr6Like(arg: unknown): arg is SockAddr6Like | SockAddr6Arr {
  if (isString(arg)) {
    const parts = splitSockAddrRaw(arg)
    return !!parts && isIp6Like(parts[0]) && isPort(parseInt(parts[1]))
  } else if (isArray(arg)) {
    return isArray(arg[0]) && isIp6Arr(arg[0]) && !isArray(arg[1]) && isPort(parseInt(arg[1]))
  }

  return false
}

export function isSockAddrAny(arg: Maybe<undefined | SockAddrAnyRaw>): arg is SockAddrAny
export function isSockAddrAny(arg: Maybe<undefined | SockAddrArrRaw>): arg is SockAddrAnyArr
export function isSockAddrAny(arg: unknown): arg is SockAddrAny | SockAddrAnyArr
export function isSockAddrAny(arg: unknown): arg is SockAddrAny | SockAddrAnyArr {
  if (isString(arg)) {
    const parts = splitSockAddrRaw(arg)
    return !!parts && isIpStart(parts[0]) && isPort(parseInt(parts[1]))
  } else if (isArray(arg)) {
    return isArray(arg[0]) && isIpStart(arg[0]) && !isArray(arg[1]) && isPort(parseInt(arg[1]))
  }

  return false
}
