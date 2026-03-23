import { endsWith, every, includes, isArray, isNullable, isNumber, isString, parseInt, startsWith } from 'ucode-lib-loudash'
import type { Brand, LiteralUnion, Maybe } from '@ucode-ts/types'

export const IP4_ARR_LENGTH = 4
export const IP6_ARR_LENGTH = 16
export const IP4_ZERO = '0.0.0.0' as Ip4Zero
export const IP6_ZERO = '::' as Ip6Zero

/**
 * Just IP
 */

// IpLike

export function isIpLike(arg: IpLike | IpZeroLike): arg is IpLike
export function isIpLike(arg: unknown): arg is IpLike
export function isIpLike(arg: unknown): arg is IpLike {
  return isString(arg) && (includes(arg, '.') || includes(arg, ':'))
}

export function isIp4Like(arg: Ip4Like | Ip4ZeroLike): arg is Ip4Like
export function isIp4Like(arg: unknown): arg is Ip4Like
export function isIp4Like(arg: unknown): arg is Ip4Like {
  return isString(arg) && includes(arg, '.')
}

export function isIp6Like(arg: Ip6Like | Ip6ZeroLike): arg is Ip6Like
export function isIp6Like(arg: unknown): arg is Ip6Like
export function isIp6Like(arg: unknown): arg is Ip6Like {
  return isString(arg) && includes(arg, ':')
}

// Ip

export function isIp(arg: IpLike | IpZeroLike): arg is Ip
export function isIp(arg: unknown): arg is Ip
export function isIp(arg: unknown): arg is Ip {
  return isIpLike(arg) && !!iptoarr(arg)
}

export function isIp4(arg: Ip4Like | Ip4ZeroLike): arg is Ip4
export function isIp4(arg: unknown): arg is Ip4
export function isIp4(arg: unknown): arg is Ip4 {
  return isIp4Like(arg) && !!iptoarr(arg)
}

export function isIp6(arg: Ip6Like | Ip6ZeroLike): arg is Ip6
export function isIp6(arg: unknown): arg is Ip6
export function isIp6(arg: unknown): arg is Ip6 {
  return isIp6Like(arg) && !!iptoarr(arg)
}

export function isIpZero(arg: IpZeroLike): arg is IpZero
export function isIpZero(arg: unknown): arg is IpZero
export function isIpZero(arg: unknown): arg is IpZero {
  return isIp(arg) && (arg === IP4_ZERO || arg === IP6_ZERO)
}

export function isIp4Zero(arg: Ip4ZeroLike): arg is Ip4Zero
export function isIp4Zero(arg: unknown): arg is Ip4Zero
export function isIp4Zero(arg: unknown): arg is Ip4Zero {
  return isIp4(arg) && arg === IP4_ZERO
}

export function isIp6Zero(arg: Ip6ZeroLike): arg is Ip6Zero
export function isIp6Zero(arg: unknown): arg is Ip6Zero
export function isIp6Zero(arg: unknown): arg is Ip6Zero {
  return isIp6(arg) && arg === IP6_ZERO
}

// IpArrLike

export function isIpArrLike(arg: unknown): arg is IpArrLike {
  return isArray(arg) && (length(arg) === IP4_ARR_LENGTH || length(arg) === IP6_ARR_LENGTH) && every(arg, isNumber)
}

export function isIp4ArrLike(arg: unknown): arg is Ip4ArrLike {
  return isArray(arg) && length(arg) === IP4_ARR_LENGTH && every(arg, isNumber)
}

export function isIp6ArrLike(arg: unknown): arg is Ip6ArrLike {
  return isArray(arg) && length(arg) === IP6_ARR_LENGTH && every(arg, isNumber)
}

export function isIpZeroArrLike(arg: unknown): arg is IpZeroArrLike {
  return isIpArrLike(arg) && every(arg, (_) => _ === 0)
}

export function isIp4ZeroArrLike(arg: unknown): arg is Ip4ZeroArrLike {
  return isIp4ArrLike(arg) && every(arg, (octet) => octet === 0)
}

export function isIp6ZeroArrLike(arg: unknown): arg is Ip6ZeroArrLike {
  return isIp6ArrLike(arg) && every(arg, (hextet) => hextet === 0)
}

// IpArr

export function isIpArr(arg: unknown): arg is IpArr {
  return isIpArrLike(arg) && !!arrtoip(arg)
}

export function isIp4Arr(arg: unknown): arg is Ip4Arr {
  return isIp4ArrLike(arg) && !!arrtoip(arg)
}

export function isIp6Arr(arg: unknown): arg is Ip6Arr {
  return isIp6ArrLike(arg) && !!arrtoip(arg)
}

export function isIpZeroArr(arg: unknown): arg is IpZeroArr {
  return isIpArr(arg) && every(arg, (_) => _ === 0)
}

export function isIp4ZeroArr(arg: unknown): arg is Ip4ZeroArr {
  return isIp4Arr(arg) && every(arg, (octet) => octet === 0)
}

export function isIp6ZeroArr(arg: unknown): arg is Ip6ZeroArr {
  return isIp6Arr(arg) && every(arg, (hextet) => hextet === 0)
}

/**
 * Ip ranges
 */

// 'like'-types

export type IpRangeExample = Ip4RangeExample | Ip6RangeExample
export type Ip4RangeExample = `${Ip4Example}-${Ip4Example}`
export type Ip6RangeExample = `${Ip6Example}-${Ip6Example}`

export type IpRangeLike = LiteralUnion<IpRangeExample>
export type Ip4RangeLike = LiteralUnion<Ip4RangeExample>
export type Ip6RangeLike = LiteralUnion<Ip6RangeExample>

export type IpRangeArrLike = Ip4RangeArrLike | Ip6RangeArrLike
export type Ip4RangeArrLike = [Ip4ArrLike, Ip4ArrLike]
export type Ip6RangeArrLike = [Ip6ArrLike, Ip6ArrLike]

// 'like'-guards

export function isIpRangeLike(arg: IpRangeLike): arg is IpRangeLike
export function isIpRangeLike(arg: unknown): arg is IpRangeLike
export function isIpRangeLike(arg: unknown): arg is IpRangeLike {
  return isIpLike(arg) && includes(arg, '-')
}

export function isIp4RangeLike(arg: Ip4RangeLike): arg is Ip4RangeLike
export function isIp4RangeLike(arg: unknown): arg is Ip4RangeLike
export function isIp4RangeLike(arg: unknown): arg is Ip4RangeLike {
  return isIp4Like(arg) && includes(arg, '-')
}

export function isIp6RangeLike(arg: Ip6RangeLike): arg is Ip6RangeLike
export function isIp6RangeLike(arg: unknown): arg is Ip6RangeLike
export function isIp6RangeLike(arg: unknown): arg is Ip6RangeLike {
  return isIp6Like(arg) && includes(arg, '-')
}

export function isIpRangeArrLike(arg: unknown): arg is IpRangeArrLike {
  return isArray(arg) && length(arg) === 2 && every(arg, isIpLike)
}

export function isIp4RangeArrLike(arg: unknown): arg is Ip4RangeArrLike {
  return isArray(arg) && length(arg) === 2 && every(arg, isIp4Like)
}

export function isIp6RangeArrLike(arg: unknown): arg is Ip6RangeArrLike {
  return isArray(arg) && length(arg) === 2 && every(arg, isIp6Like)
}

// types

export type IpRange = Ip4Range | Ip6Range
export type Ip4Range = Brand<`${Ip4}-${Ip4}`, 'Ip4Range'>
export type Ip6Range = Brand<`${Ip6}-${Ip6}`, 'Ip6Range'>

export type IpRangeArr = Ip4RangeArr | Ip6RangeArr
export type Ip4RangeArr = Brand<[Ip4Arr, Ip4Arr], 'Ip4RangeArr'>
export type Ip6RangeArr = Brand<[Ip6Arr, Ip6Arr], 'Ip6RangeArr'>

// converters

/** `ip-ip` => `[ipArr, ipArr]` */

export function ipRange2arr(arg: Ip4Range): Ip4RangeArr
export function ipRange2arr(arg: Ip6Range): Ip6RangeArr
export function ipRange2arr(arg: IpRange): IpRangeArr
export function ipRange2arr(arg: null): null
export function ipRange2arr(arg: Maybe<IpRangeLike>): Maybe<IpRangeArr>
export function ipRange2arr(arg: Maybe<IpRangeLike>): Maybe<IpRangeArr> {
  if (!isIpRangeLike(arg)) return null

  const arr = split(arg, '-')
  if (length(arr) != 2) return null

  const range = map(arr, (p) => iptoarr(p))

  // prettier-ignore
  return every(range, isIp4Arr) || every(range, isIp6Arr)
  ? range as IpRangeArr
  : null
}

/** `[ipArr, ipArr]` => `ip-ip` */

export function arr2ipRange(arg: IpRangeArr): IpRange
export function arr2ipRange(arg: IpRangeArrLike): Maybe<IpRange>
export function arr2ipRange(arg: null): null
export function arr2ipRange(arg: Maybe<IpRangeArrLike>): Maybe<IpRange>
export function arr2ipRange(arg: Maybe<IpRangeArrLike>): Maybe<IpRange> {
  if (!isIpRangeArrLike(arg)) return null

  // prettier-ignore
  return every(arg, isIp4Arr) || every(arg, isIp6Arr)
    ? `${arg[0]}-${arg[1]}` as IpRange
    : null
}

// guards

export function isIpRange(arg: IpRangeLike): arg is IpRange
export function isIpRange(arg: unknown): arg is IpRange
export function isIpRange(arg: unknown): arg is IpRange {
  return isIpRangeLike(arg) && !!ipRange2arr(arg)
}

export function isIp4Range(arg: Ip4RangeLike): arg is Ip4Range
export function isIp4Range(arg: unknown): arg is Ip4Range
export function isIp4Range(arg: unknown): arg is Ip4Range {
  return isIp4RangeLike(arg) && !!ipRange2arr(arg)
}

export function isIp6Range(arg: Ip6RangeLike): arg is Ip6Range
export function isIp6Range(arg: unknown): arg is Ip6Range
export function isIp6Range(arg: unknown): arg is Ip6Range {
  return isIp6RangeLike(arg) && !!ipRange2arr(arg)
}

export function isIpRangeArr(arg: unknown): arg is IpRangeArr {
  return isIpRangeArrLike(arg) && !!arr2ipRange(arg)
}

export function isIp4RangeArr(arg: unknown): arg is Ip4RangeArr {
  return isIp4RangeArrLike(arg) && !!arr2ipRange(arg)
}

export function isIp6RangeArr(arg: unknown): arg is Ip6RangeArr {
  return isIp6RangeArrLike(arg) && !!arr2ipRange(arg)
}

/**
 * Port
 */

// 'like'-types

export type PortExample = 12345
export type PortLike = LiteralUnion<PortExample, number>

// 'like'-guards

export function isPortLike(arg: PortLike): arg is Port
export function isPortLike(arg: unknown): arg is Port
export function isPortLike(arg: unknown): arg is Port {
  return isNumber(arg)
}

// types

export type Port = Brand<number, 'PortZero' | 'PortWellKnown' | 'PortUser' | 'PortDynamic'>
export type PortZero = Brand<number, 'PortZero'>
export type PortWellKnown = Brand<number, 'PortWellKnown'>
export type PortUser = Brand<number, 'PortUser'>
export type PortDynamic = Brand<number, 'PortDynamic'>

// guards

export const PORT_MIN = 0 as const
export const PORT_MAX = 65535 as const

export const PORT_WELL_KNOWN_MIN = 0 as const
export const PORT_WELL_KNOWN_MAX = 1023 as const

export const PORT_REGISTERED_MIN = 1024 as const
export const PORT_REGISTERED_MAX = 49151 as const

export const PORT_EPHEMERAL_MIN = 49152 as const
export const PORT_EPHEMERAL_MAX = 65535 as const

export function isPort(arg: PortLike): arg is Port
export function isPort(arg: unknown): arg is Port
export function isPort(arg: unknown): arg is Port {
  return isPortLike(arg) && arg >= PORT_MIN && arg <= PORT_MAX
}

export function isPortZero(arg: PortLike): arg is PortZero
export function isPortZero(arg: unknown): arg is PortZero
export function isPortZero(arg: unknown): arg is PortZero {
  return isPortLike(arg) && arg === 0
}

export function isPortWellKnown(arg: PortLike): arg is PortWellKnown
export function isPortWellKnown(arg: unknown): arg is PortWellKnown
export function isPortWellKnown(arg: unknown): arg is PortWellKnown {
  return isPortLike(arg) && arg >= PORT_WELL_KNOWN_MIN && arg <= PORT_WELL_KNOWN_MAX
}

export function isPortRegistered(arg: PortLike): arg is PortUser
export function isPortRegistered(arg: unknown): arg is PortUser
export function isPortRegistered(arg: unknown): arg is PortUser {
  return isPortLike(arg) && arg >= PORT_REGISTERED_MIN && arg <= PORT_REGISTERED_MAX
}

export function isPortEphemeral(arg: PortLike): arg is PortDynamic
export function isPortEphemeral(arg: unknown): arg is PortDynamic
export function isPortEphemeral(arg: unknown): arg is PortDynamic {
  return isPortLike(arg) && arg >= PORT_EPHEMERAL_MIN && arg <= PORT_EPHEMERAL_MAX
}

/**
 * Port ranges
 */

// 'like'-types

export type PortRangeExample = '12345-12399'

export type PortRangeLike = LiteralUnion<PortRangeExample>
export type PortRangeArrLike = [PortLike, PortLike]

// 'like'-guards

export function isPortRangeLike(arg: PortRangeLike): arg is PortRangeLike
export function isPortRangeLike(arg: unknown): arg is PortRangeLike
export function isPortRangeLike(arg: unknown): arg is PortRangeLike {
  return isString(arg) && includes(arg, '-')
}

export function isPortRangeArrLike(arg: unknown): arg is PortRangeArrLike {
  return isArray(arg) && length(arg) === 2 && every(arg, isNumber)
}

// types

export type PortRange = Brand<`${Port}-${Port}`, 'PortRange'>
export type PortRangeArr = Brand<[Port, Port], 'PortRangeArr'>

// converters

/** `port-port` => `[port, port]` */

export function portRange2arr(arg: PortRange): PortRangeArr
export function portRange2arr(arg: null): null
export function portRange2arr(arg: Maybe<PortRangeLike>): Maybe<PortRangeArr>
export function portRange2arr(arg: Maybe<PortRangeLike>): Maybe<PortRangeArr> {
  if (!isPortRangeLike(arg)) return null

  const arr = split(arg, '-')
  if (length(arr) != 2) return null

  const range = map(arr, (p) => parseInt(p))

  // prettier-ignore
  return every(range, isPort) /* && min <= max*/
    ? range as PortRangeArr
    : null
}

/** `[port, port]` => `port-port` */

export function arr2PortRange(arg: PortRangeArr): PortRange
export function arr2PortRange(arg: null): null
export function arr2PortRange(arg: Maybe<PortRangeArrLike>): Maybe<PortRange>
export function arr2PortRange(arg: Maybe<PortRangeArrLike>): Maybe<PortRange> {
  if (!isPortRangeArrLike(arg)) return null

  // prettier-ignore
  return every(arg, isPort) /* && min <= max */
    ? `${arg[0]}-${arg[1]}` as PortRange
    : null
}

// guards

export function isPortRange(arg: PortRangeLike): arg is PortRange
export function isPortRange(arg: unknown): arg is PortRange
export function isPortRange(arg: unknown): arg is PortRange {
  return isPortRangeLike(arg) && !!portRange2arr(arg)
}

export function isPortRangeArr(arg: PortRangeArrLike): arg is PortRangeArr
export function isPortRangeArr(arg: unknown): arg is PortRangeArr
export function isPortRangeArr(arg: unknown): arg is PortRangeArr {
  return isPortRangeArrLike(arg) && !!arr2PortRange(arg)
}

/**
 * Ip with port
 */

// 'like'-types

export type IpPortExample = Ip4PortExample | Ip6PortExample
export type Ip4PortExample = `${Ip4Example}:${PortExample}`
export type Ip6PortExample = `[${Ip6Example}]:${PortExample}`

export type IpPortLike = LiteralUnion<IpPortExample>
export type Ip4PortLike = LiteralUnion<Ip4PortExample>
export type Ip6PortLike = LiteralUnion<Ip6PortExample>

export type IpZeroPortExample = Ip4ZeroPortExample | Ip6ZeroPortExample
export type Ip4ZeroPortExample = `${Ip4ZeroExample}:${PortExample}`
export type Ip6ZeroPortExample = `[${Ip6ZeroExample}]:${PortExample}`

export type IpZeroPortLike = LiteralUnion<IpZeroPortExample>
export type Ip4ZeroPortLike = LiteralUnion<Ip4ZeroPortExample>
export type Ip6ZeroPortLike = LiteralUnion<Ip6ZeroPortExample>

export type IpPortArrLike = Ip4PortArrLike | Ip6PortArrLike
export type Ip4PortArrLike = [Ip4ArrLike, PortLike]
export type Ip6PortArrLike = [Ip6ArrLike, PortLike]

// 'like'-guards

export function isIpPortLike(arg: IpPortLike): arg is IpPortLike
export function isIpPortLike(arg: unknown): arg is IpPortLike
export function isIpPortLike(arg: unknown): arg is IpPortLike {
  return isIpLike(arg) && (includes(arg, ']:') || includes(arg, ':'))
}

export function isIp4PortLike(arg: Ip4PortLike): arg is Ip4PortLike
export function isIp4PortLike(arg: unknown): arg is Ip4PortLike
export function isIp4PortLike(arg: unknown): arg is Ip4PortLike {
  return isIp4Like(arg) && includes(arg, ':')
}

export function isIp6PortLike(arg: Ip6PortLike): arg is Ip6PortLike
export function isIp6PortLike(arg: unknown): arg is Ip6PortLike
export function isIp6PortLike(arg: unknown): arg is Ip6PortLike {
  return isIp6Like(arg) && includes(arg, ']:')
}

export function isIpPortArrLike(arg: unknown): arg is IpPortArrLike {
  return isArray(arg) && length(arg) === 2 && isPortLike(arg[1]) && isIpLike(arg[0])
}

export function isIp4PortArrLike(arg: unknown): arg is Ip4PortArrLike {
  return isArray(arg) && length(arg) === 2 && isPortLike(arg[1]) && isIp4Like(arg[0])
}

export function isIp6PortArrLike(arg: unknown): arg is Ip6PortArrLike {
  return isArray(arg) && length(arg) === 2 && isPortLike(arg[1]) && isIp6Like(arg[0])
}

// types

export type IpPort = Ip4Port | Ip6Port
export type Ip4Port = Brand<`${Ip4}:${Port}`, 'Ip4Port'>
export type Ip6Port = Brand<`[${Ip6}]:${Port}`, 'Ip6Port'>

export type IpPortArr = Ip4PortArr | Ip6PortArr
export type Ip4PortArr = Brand<[Ip4Arr, Port], 'Ip4PortArr'>
export type Ip6PortArr = Brand<[Ip6Arr, Port], 'Ip6PortArr'>

// converters

/** `ip:port` => `[ipArr, port]` */

export function ipPort2arr(arg: Ip4Port): Ip4PortArr
export function ipPort2arr(arg: Ip6Port): Ip6PortArr
export function ipPort2arr(arg: IpPort): IpPortArr
export function ipPort2arr(arg: null): null
export function ipPort2arr(arg: Maybe<IpPortLike>): Maybe<IpPortArr>
export function ipPort2arr(arg: Maybe<IpPortLike>): Maybe<IpPortArr> {
  if (!isIpPortLike(arg)) return null

  const sepIdx = rindex(arg, ':')
  if (sepIdx < 0) return null

  const ipLike = substr(arg, 0, sepIdx)
  const portLike = substr(arg, sepIdx + 1)
  if (!length(ipLike) || !length(portLike)) return null

  const port = parseInt(portLike)
  if (!isPort(port)) return null

  const ipArr = iptoarr(trim(ipLike, '[]'))
  if (isNullable(ipArr)) return null

  return [ipArr, port] as IpPortArr
}

/** `[ipArr, port]` => `ip:port` */

export function arr2ipPort(arg: Ip4PortArr): Ip4Port
export function arr2ipPort(arg: Ip6PortArr): Ip6Port
export function arr2ipPort(arg: IpPortArr): IpPort
export function arr2ipPort(arg: null): null
export function arr2ipPort(arg: Maybe<IpPortArrLike>): Maybe<IpPort>
export function arr2ipPort(arg: Maybe<IpPortArrLike>): Maybe<IpPort> {
  if (!isIpPortArrLike(arg)) return null

  const [ipArr, port] = arg

  if (!isPort(port)) return null

  let ip = arrtoip(ipArr)
  if (isNullable(ip)) return null

  // prettier-ignore
  return join(':', [
    isIp6ArrLike(ipArr) ? `[${ip}]` : ip,
    port
  ]) as IpPort
}

// guards

export function isIpPort(arg: IpPortLike): arg is IpPort
export function isIpPort(arg: unknown): arg is IpPort
export function isIpPort(arg: unknown): arg is IpPort {
  return isIpPortLike(arg) && !!ipPort2arr(arg)
}

export function isIp4Port(arg: Ip4PortLike): arg is Ip4Port
export function isIp4Port(arg: unknown): arg is Ip4Port
export function isIp4Port(arg: unknown): arg is Ip4Port {
  return isIp4PortLike(arg) && !!ipPort2arr(arg)
}

export function isIp6Port(arg: Ip6PortLike): arg is Ip6Port
export function isIp6Port(arg: unknown): arg is Ip6Port
export function isIp6Port(arg: unknown): arg is Ip6Port {
  return isIp6PortLike(arg) && !!ipPort2arr(arg)
}

export function isIpPortArr(arg: unknown): arg is IpPortArr {
  return isIpPortArrLike(arg) && !!arr2ipPort(arg)
}

export function isIp4PortArr(arg: unknown): arg is Ip4PortArr {
  return isIp4PortArrLike(arg) && !!arr2ipPort(arg)
}

export function isIp6PortArr(arg: unknown): arg is Ip6PortArr {
  return isIp6PortArrLike(arg) && !!arr2ipPort(arg)
}

/**
 * Ip prefix
 */

// 'like'-types

export type IpPrefixZeroExample = 0
export type Ip4Prefix4Example = 8 | 32
export type Ip6PrefixExample = 64 | 128

export type IpPrefixLike = LiteralUnion<IpPrefixZeroExample | Ip4Prefix4Example | Ip6PrefixExample, number>
export type IpPrefixZeroLike = LiteralUnion<IpPrefixZeroExample, number>
export type Ip4PrefixLike = LiteralUnion<Ip4Prefix4Example, number>
export type Ip6PrefixLike = LiteralUnion<Ip6PrefixExample, number>

// 'like'-guards

export function isIpPrefixLike(arg: IpPrefixLike): arg is IpPrefixLike
export function isIpPrefixLike(arg: unknown): arg is IpPrefixLike
export function isIpPrefixLike(arg: unknown): arg is IpPrefixLike {
  return isNumber(arg)
}

// types

export type IpPrefix = Brand<number, 'IpPrefixZero' | 'Ip4Prefix' | 'Ip6Prefix'>
export type IpPrefixZero = Brand<number, 'IpPrefixZero'>
export type Ip4Prefix = Brand<number, 'Ip4Prefix' | 'IpPrefixZero'>
export type Ip6Prefix = Brand<number, 'Ip6Prefix' | 'IpPrefixZero'>

// guards

export function isIpPrefix(arg: IpPrefixLike): arg is IpPrefix
export function isIpPrefix(arg: unknown): arg is IpPrefix
export function isIpPrefix(arg: unknown): arg is IpPrefix {
  if (!isIpPrefixLike(arg)) return false

  return arg >= 0 && arg <= 128
}

export function isIpPrefixZero(arg: IpPrefixZeroLike): arg is IpPrefixZero
export function isIpPrefixZero(arg: unknown): arg is IpPrefixZero
export function isIpPrefixZero(arg: unknown): arg is IpPrefixZero {
  if (!isIpPrefixLike(arg)) return false

  return arg === 0
}

export function isIp4Prefix(arg: Ip4PrefixLike): arg is Ip4Prefix
export function isIp4Prefix(arg: unknown): arg is Ip4Prefix
export function isIp4Prefix(arg: unknown): arg is Ip4Prefix {
  if (!isIpPrefixLike(arg)) return false

  return arg >= 0 && arg <= 32
}

export function isIp6Prefix(arg: Ip6PrefixLike): arg is Ip6Prefix
export function isIp6Prefix(arg: unknown): arg is Ip6Prefix
export function isIp6Prefix(arg: unknown): arg is Ip6Prefix {
  if (!isIpPrefixLike(arg)) return false

  return arg >= 0 && arg <= 128
}

/**
 * Cidr `ip/mask`
 */

// 'like'-types

export type CidrExample = Cidr4Example | Cidr6Example
export type Cidr4Example = `${Ip4Example}/${Ip4Prefix4Example}`
export type Cidr6Example = `${Ip6Example}/${Ip6PrefixExample}`

export type CidrZeroExample = Cidr4ZeroExample | Cidr6ZeroExample
export type Cidr4ZeroExample = `${Ip4ZeroExample}/${IpPrefixZeroExample}`
export type Cidr6ZeroExample = `${Ip6ZeroExample}/${IpPrefixZeroExample}`

export type CidrLike = LiteralUnion<CidrExample>
export type Cidr4Like = LiteralUnion<Cidr4Example>
export type Cidr6Like = LiteralUnion<Cidr6Example>

export type CidrZeroLike = LiteralUnion<CidrZeroExample>
export type Cidr4ZeroLike = LiteralUnion<Cidr4ZeroExample>
export type Cidr6ZeroLike = LiteralUnion<Cidr6ZeroExample>

export type CidrArrLike = Cidr4ArrLike | Cidr6ArrLike
export type Cidr4ArrLike = [Ip4ArrLike, number]
export type Cidr6ArrLike = [Ip6ArrLike, number]

// 'like'-guards

export function isCidrLike(arg: CidrLike | CidrZeroLike): arg is CidrLike
export function isCidrLike(arg: unknown): arg is CidrLike
export function isCidrLike(arg: unknown): arg is CidrLike {
  return isIpLike(arg) && includes(arg, '/')
}

export function isCidr4Like(arg: Cidr4Like | Cidr4ZeroLike): arg is Cidr4Like
export function isCidr4Like(arg: unknown): arg is Cidr4Like
export function isCidr4Like(arg: unknown): arg is Cidr4Like {
  return isIp4Like(arg) && includes(arg, '/')
}

export function isCidr6Like(arg: Cidr6Like | Cidr6ZeroLike): arg is Cidr6Like
export function isCidr6Like(arg: unknown): arg is Cidr6Like
export function isCidr6Like(arg: unknown): arg is Cidr6Like {
  return isIp6Like(arg) && includes(arg, '/')
}

export function isCidrArrLike(arg: unknown): arg is CidrArrLike {
  return isArray(arg) && length(arg) === 2 && isIpPrefixLike(arg[1]) && isIpLike(arg[0])
}

export function isCidr4ArrLike(arg: unknown): arg is Cidr4ArrLike {
  return isArray(arg) && length(arg) === 2 && isIpPrefixLike(arg[1]) && isIp4Like(arg[0])
}

export function isCidr6ArrLike(arg: unknown): arg is Cidr6ArrLike {
  return isArray(arg) && length(arg) === 2 && isIpPrefixLike(arg[1]) && isIp6Like(arg[0])
}

// types

export type Cidr = Cidr4 | Cidr6 | Cidr4Zero | Cidr6Zero
export type CidrZero = Cidr4Zero | Cidr6Zero

export type Cidr4 = Brand<`${Ip4}/${Ip4Prefix}`, 'Cidr4' | 'Cidr4Zero'>
export type Cidr4Zero = Brand<`${Ip4Zero}/${IpPrefixZero}`, 'Cidr4Zero'>

export type Cidr6 = Brand<`${Ip6}/${Ip6Prefix}`, 'Cidr6' | 'Cidr6Zero'>
export type Cidr6Zero = Brand<`${Ip6Zero}/${IpPrefixZero}`, 'Cidr6Zero'>

export type CidrArr = Cidr4Arr | Cidr6Arr
export type CidrZeroArr = Cidr4ZeroArr | Cidr6ZeroArr

export type Cidr4Arr = Brand<[Ip4Arr, Ip4Prefix], 'Cidr4Arr' | 'Cidr4ZeroArr'>
export type Cidr4ZeroArr = Brand<[Ip4ZeroArr, IpPrefixZero], 'Cidr4ZeroArr'>

export type Cidr6Arr = Brand<[Ip6Arr, Ip6Prefix], 'Cidr6Arr' | 'Cidr6ZeroArr'>
export type Cidr6ZeroArr = Brand<[Ip6ZeroArr, IpPrefixZero], 'Cidr6ZeroArr'>

// converters

/** `ip/mask` => `[ipArr, mask]` */

export function cidr2arr(arg: Cidr4Zero): Cidr4ZeroArr
export function cidr2arr(arg: Cidr4): Cidr4Arr
export function cidr2arr(arg: Cidr6Zero): Cidr6ZeroArr
export function cidr2arr(arg: Cidr6): Cidr6Arr
export function cidr2arr(arg: CidrZero): CidrZeroArr
export function cidr2arr(arg: Cidr): CidrArr
export function cidr2arr(arg: null): null
export function cidr2arr(arg: Maybe<CidrLike | CidrZeroLike>): Maybe<CidrArr>
export function cidr2arr(arg: Maybe<CidrLike | CidrZeroLike>): Maybe<CidrArr> {
  if (!isCidrLike(arg)) return null

  const arr = split(arg, '/')
  if (length(arr) !== 2) return null

  const [ipLike, maskLike] = arr

  const ipArr = isIpLike(ipLike) ? iptoarr(ipLike) : null
  if (isNullable(ipArr)) return null

  const mask = isIpPrefixLike(maskLike) ? parseInt(maskLike) : null

  // prettier-ignore
  const isMaskValid = mask
    ? isIp4ArrLike(ipArr)
      ? isIp4Prefix(mask)
      : isIp6Prefix(mask)
    : false

  if (!isMaskValid) return null

  return [ipArr, mask] as CidrArr
}

/** `[ipArr, mask]` => `ip/mask` */

export function arr2cidr(arg: Cidr4ZeroArr): Cidr4Zero
export function arr2cidr(arg: Cidr4Arr): Cidr4
export function arr2cidr(arg: Cidr6ZeroArr): Cidr6Zero
export function arr2cidr(arg: Cidr6Arr): Cidr6
export function arr2cidr(arg: CidrZeroArr): CidrZero
export function arr2cidr(arg: CidrArr): Cidr
export function arr2cidr(arg: null): null
export function arr2cidr(arg: Maybe<CidrArrLike>): Maybe<Cidr>
export function arr2cidr(arg: Maybe<CidrArrLike>): Maybe<Cidr> {
  if (!isCidrArrLike(arg)) return null

  const [ipArr, mask] = arg

  const ip = arrtoip(ipArr)
  if (isNullable(ip)) return null

  // prettier-ignore
  const isMaskValid = isIp4ArrLike(ipArr)
    ? isIp4Prefix(mask)
    : isIp6Prefix(mask)

  if (!isMaskValid) return null

  return `${ip}/${mask}` as Cidr
}

// guards

// Cidr

export function isCidr(arg: CidrLike | CidrZeroLike): arg is Cidr
export function isCidr(arg: unknown): arg is Cidr
export function isCidr(arg: unknown): arg is Cidr {
  return isCidrLike(arg) && !!cidr2arr(arg)
}

export function isCidr4(arg: Cidr4Like | Cidr4ZeroLike): arg is Cidr4
export function isCidr4(arg: unknown): arg is Cidr4
export function isCidr4(arg: unknown): arg is Cidr4 {
  return isCidr4Like(arg) && !!cidr2arr(arg)
}

export function isCidr6(arg: Cidr6Like | Cidr6ZeroLike): arg is Cidr6
export function isCidr6(arg: unknown): arg is Cidr6
export function isCidr6(arg: unknown): arg is Cidr6 {
  return isCidr6Like(arg) && !!cidr2arr(arg)
}

export function isCidrZero(arg: CidrZeroLike): arg is CidrZero
export function isCidrZero(arg: unknown): arg is CidrZero
export function isCidrZero(arg: unknown): arg is CidrZero {
  if (!isCidrLike(arg)) return false

  const arr = cidr2arr(arg)
  return arr ? isIpPrefixZero(arr[1]) && isIpZeroArrLike(arr[0]) : false
}

export function isCidr4Zero(arg: Cidr4ZeroLike): arg is Cidr4Zero
export function isCidr4Zero(arg: unknown): arg is Cidr4Zero
export function isCidr4Zero(arg: unknown): arg is Cidr4Zero {
  if (!isCidr4Like(arg)) return false

  const arr = cidr2arr(arg)
  return arr ? isIpPrefixZero(arr[1]) && isIp4ZeroArrLike(arr[0]) : false
}

export function isCidr6Zero(arg: Cidr6ZeroLike): arg is Cidr6Zero
export function isCidr6Zero(arg: unknown): arg is Cidr6Zero
export function isCidr6Zero(arg: unknown): arg is Cidr6Zero {
  if (!isCidr6Like(arg)) return false

  const arr = cidr2arr(arg)
  return arr ? isIpPrefixZero(arr[1]) && isIp6ZeroArrLike(arr[0]) : false
}

// CidrArr

export function isCidrArr(arg: unknown): arg is CidrArr {
  if (!isCidrArrLike(arg)) return false

  return isIpPrefix(arg[1]) && isIpArr(arg[0])
}

export function isCidr4Arr(arg: unknown): arg is Cidr4Arr {
  if (!isCidr4ArrLike(arg)) return false

  return isIp4Prefix(arg[1]) && isIp4Arr(arg[0])
}

export function isCidr6Arr(arg: unknown): arg is Cidr6Arr {
  if (!isCidr6ArrLike(arg)) return false

  return isIp6Prefix(arg[1]) && isIp6Arr(arg[0])
}

export function isCidrZeroArr(arg: unknown): arg is CidrZeroArr {
  return isCidrArr(arg) && isIpPrefixZero(arg[1]) && isIpZeroArrLike(arg[0])
}

export function isCidr4ZeroArr(arg: unknown): arg is Cidr4ZeroArr {
  return isCidr4Arr(arg) && isIpPrefixZero(arg[1]) && isIp4ZeroArrLike(arg[0])
}

export function isCidr6ZeroArr(arg: unknown): arg is Cidr6ZeroArr {
  return isCidr6Arr(arg) && isIpPrefixZero(arg[1]) && isIp4ZeroArrLike(arg[0])
}

/**
 * Hostname
 */

// 'like'-types

export type HostnameExample = 'localhost' | 'host.name'
export type HostnameLike<Example extends string = HostnameExample> = LiteralUnion<Example>

// 'like'-guards

const HOSTNAME_VALID_CHARS_RE = /^([a-zA-Z0-9-.]+)$/g

export function isHostnameLike(arg: HostnameLike): arg is HostnameLike
export function isHostnameLike(arg: unknown): arg is HostnameLike
export function isHostnameLike(arg: unknown): arg is HostnameLike {
  return isString(arg) && !!match(arg, HOSTNAME_VALID_CHARS_RE)
}

// types

export type Hostname = Brand<string, 'Hostname'>

// guards

// https://github.com/miguelmota/is-valid-hostname/blob/71a4e56c81d58d111de97dd05917fb8bb1158652/index.js
export function isHostname(arg: HostnameLike): arg is Hostname
export function isHostname(arg: unknown): arg is Hostname
export function isHostname(arg: unknown): arg is Hostname {
  if (!isHostnameLike(arg)) return false

  let str = arg
  let len = length(str)

  if (!len) return false

  if (endsWith(str, '.')) {
    str = substr(str, 0, len - 1)
  }

  if (length(str) > 253) return false

  return every(split(str, '.'), (label) => {
    return length(label) < 64 && !startsWith(label, '-') && !endsWith(label, '-') && !!match(label, HOSTNAME_VALID_CHARS_RE)
  })
}

/**
 * Hostname with ip
 */

// 'like'-types

export type HostnamePortExample = `${HostnameExample}:${PortExample}`

export type HostnamePortLike = LiteralUnion<HostnamePortExample>
export type HostnamePortArrLike = [HostnameLike, PortLike]

// 'like'-guards

export function isHostnamePortLike(arg: HostnamePortLike): arg is HostnamePortLike
export function isHostnamePortLike(arg: unknown): arg is HostnamePortLike
export function isHostnamePortLike(arg: unknown): arg is HostnamePortLike {
  return isString(arg) && includes(arg, ':')
}

export function isHostnamePortArrLike(arg: HostnamePortArrLike): arg is HostnamePortArrLike
export function isHostnamePortArrLike(arg: unknown): arg is HostnamePortArrLike
export function isHostnamePortArrLike(arg: unknown): arg is HostnamePortArrLike {
  return isArray(arg) && length(arg) === 2 && isPortLike(arg[1]) && isHostnameLike(arg[0])
}

// types

export type HostnamePort = Brand<`${Hostname}:${Port}`, 'HostnamePort'>
export type HostnamePortArr = Brand<[Hostname, Port], 'HostnamePortArr'>

// converters

/** `hostname:port` => `[hostname, port]` */

export function hostnamePort2arr(arg: HostnamePort): HostnamePortArr
export function hostnamePort2arr(arg: null): null
export function hostnamePort2arr(arg: Maybe<HostnamePortLike>): Maybe<HostnamePortArr>
export function hostnamePort2arr(arg: Maybe<HostnamePortLike>): Maybe<HostnamePortArr> {
  if (!isHostnamePortLike(arg)) return null

  const arr = split(arg, ':')
  if (length(arr) !== 2) return null

  const [hostnameLike, portRaw] = arr

  const portLike = isString(portRaw) ? parseInt(portRaw) : null
  if (isNullable(portLike)) return null

  // prettier-ignore
  return isHostname(hostnameLike) && isPort(portLike)
    ? [hostnameLike, portLike] as HostnamePortArr
    : null
}

/** `[hostname, port]` => `hostname:port` */

export function arr2hostnamePort(arg: HostnamePortArr): HostnamePort
export function arr2hostnamePort(arg: null): null
export function arr2hostnamePort(arg: Maybe<HostnamePortArrLike>): Maybe<HostnamePort>
export function arr2hostnamePort(arg: Maybe<HostnamePortArrLike>): Maybe<HostnamePort> {
  if (!isHostnamePortArrLike(arg)) return null

  const [hostnameLike, portLike] = arg

  // prettier-ignore
  return isHostname(hostnameLike) && isPort(portLike)
    ? `${hostnameLike}:${portLike}` as HostnamePort
    : null
}

// guards

export function isHostnamePort(arg: HostnamePortLike): arg is HostnamePort
export function isHostnamePort(arg: unknown): arg is HostnamePort
export function isHostnamePort(arg: unknown): arg is HostnamePort {
  return isHostnamePortLike(arg) && !!hostnamePort2arr(arg)
}

export function isHostnamePortArr(arg: unknown): arg is HostnamePortArr {
  return isHostnamePortArrLike(arg) && !!arr2hostnamePort(arg)
}
