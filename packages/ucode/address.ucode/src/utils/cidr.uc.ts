/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from 'loudash.ucode/types'
import { UINT32_MAX, UINT64_MAX, fill, forEachObject, isArray, isInteger, preallocArray } from 'loudash.ucode'
import {
  type Cidr4,
  type Cidr4Arr,
  type Cidr6,
  type Cidr6Arr,
  type CidrArrRaw,
  type CidrRaw,
  IP4_PREFIX_MAX,
  IP6_ARR_LENGTH,
  IP6_PREFIX_MAX,
  type Ip4Prefix,
  type Ip6Prefix,
  getCidrArr,
  getCidrRange,
  ip4ToNum,
  isCidr6Like,
  isIp4RangeLike,
  isIp6RangeLike,
  isIpInRange,
  isIpLike,
  netmask2prefix,
  numToIp4,
  numToIp4Arr,
  prefix2netmask,
} from '../index.uc.ts'
import { compareIps } from './ip.uc.ts'

function getSolicitedNodeMulticast(ipArr: Ip6Arr): Ip6Arr {
  const a = preallocArray<number>(IP6_ARR_LENGTH)
  fill(a, 0)

  // ff02::1:ff prefix
  a[0] = 0xff
  a[1] = 0x02
  a[11] = 0x01
  a[12] = 0xff

  // copy last 3 bytes from host
  a[13] = ipArr[13]
  a[14] = ipArr[14]
  a[15] = ipArr[15]

  return a as Ip6Arr
}

function getAllNodesMulticast(): Ip6Arr {
  const a = preallocArray<number>(IP6_ARR_LENGTH)
  fill(a, 0)

  // Префикс ff02::1
  a[0] = 0xff
  a[1] = 0x02
  a[15] = 0x01

  return a as Ip6Arr
}

export type DisassembledCidr = DisassembledCidr4 | DisassembledCidr6

export type DisassembledCidr4 = {
  version: 4
  ip: Ip4
  prefix: Ip4Prefix
  netmask: IpNetmask
  wildcard: IpNetmask
  network: Ip4
  broadcast: Maybe<Ip4>
  total: number
  hosts: number
  first: Ip4
  last: Ip4
}

export type DisassembledCidr6 = {
  version: 6
  ip: Ip6
  prefix: Ip6Prefix
  network: Ip6
  multicastAll: Ip6
  multicastSolicited: Ip6
  total: number
  hosts: number
  first: Ip6
  last: Ip6
}

// prettier-ignore
type MakeDisassembledCidrArr<T> = {
  [K in keyof T]: T[K] extends infer Val
    ? Val extends Ip
      ? IpToArr<Val>
      : Val
    : never
}

export type DisassembledCidrArr = DisassembledCidr4Arr | DisassembledCidr6Arr
export type DisassembledCidr4Arr = MakeDisassembledCidrArr<DisassembledCidr4>
export type DisassembledCidr6Arr = MakeDisassembledCidrArr<DisassembledCidr6>

// prettier-ignore
type MakeDisassembledCidrRaw<T> = {
  [K in keyof T]: T[K] extends infer Val
    ? Val extends Ip
      ? Val | IpToArr<Val>
      : Val extends IpArr
        ? Val | ArrToIp<Val>
        : Val
    : never
}

function disassembledCidr<AsArr extends boolean>(
  arg: MakeDisassembledCidrRaw<DisassembledCidr4>,
  asArr: AsArr,
): AsArr extends true ? DisassembledCidr4Arr
: AsArr extends false ? DisassembledCidr4
: DisassembledCidr4 | DisassembledCidr4Arr
function disassembledCidr<AsArr extends boolean>(
  arg: MakeDisassembledCidrRaw<DisassembledCidr6>,
  asArr: AsArr,
): AsArr extends true ? DisassembledCidr6Arr
: AsArr extends false ? DisassembledCidr6
: DisassembledCidr6 | DisassembledCidr6Arr
function disassembledCidr(arg: MakeDisassembledCidrRaw<DisassembledCidr>, asArr: boolean): DisassembledCidr | DisassembledCidrArr {
  forEachObject(arg, (key, val) => {
    if (!val || !isIpLike(val)) return

    const newVal =
      asArr && !isArray(val) ? iptoarr(val)
      : !asArr && isArray(val) ? arrtoip(val)
      : val

    // @ts-expect-error not all props exists in union DisassembledCidr4 | DisassembledCidr6
    arg[key] = newVal
  })

  return arg as DisassembledCidr | DisassembledCidrArr
}

export function disassembleCidr<T extends Maybe<undefined | CidrRaw | CidrArrRaw>>(
  arg: T,
): T extends null | undefined ? null
: T extends Cidr4 ? DisassembledCidr4
: T extends Cidr6 ? DisassembledCidr6
: T extends Cidr4Arr ? DisassembledCidr4Arr
: T extends Cidr6Arr ? DisassembledCidr6Arr
: T extends CidrRaw ? DisassembledCidr | null
: T extends CidrArrRaw ? DisassembledCidrArr | null
: never
export function disassembleCidr(arg: Maybe<undefined | CidrRaw | CidrArrRaw>): Maybe<DisassembledCidr | DisassembledCidrArr> {
  const cidrArr = getCidrArr(arg)
  if (!cidrArr) return null

  const isResultForArr = isArray(arg)

  if (isCidr6Like(cidrArr)) {
    const [ipArr, prefixOrNetmask] = cidrArr
    const range = getCidrRange(cidrArr)
    const prefix = isInteger(prefixOrNetmask) ? prefixOrNetmask : netmask2prefix(prefixOrNetmask)

    const hostsBits = IP6_PREFIX_MAX - prefix
    const total =
      hostsBits === 64 ? UINT64_MAX
      : hostsBits < 64 ? 2 ** hostsBits
      : Infinity

    return disassembledCidr(
      {
        version: 6,
        ip: ipArr,
        prefix,
        /** anycast */
        network: range[0],
        multicastAll: getAllNodesMulticast(),
        multicastSolicited: getSolicitedNodeMulticast(ipArr),
        total,
        hosts: total,
        first: range[0],
        last: range[1],
      },
      isResultForArr,
    )
  }

  const [ipArr, prefixOrNetmask] = cidrArr

  const netmask = isInteger(prefixOrNetmask) ? iptoarr(prefix2netmask(prefixOrNetmask)) : prefixOrNetmask
  const prefix = isInteger(prefixOrNetmask) ? prefixOrNetmask : netmask2prefix(prefixOrNetmask)
  const hostsBits = IP4_PREFIX_MAX - prefix

  const range = getCidrRange(cidrArr)
  const [startArr, endArr] = range

  const total = 2 ** hostsBits
  const hosts =
    prefix === IP4_PREFIX_MAX ? 1
    : prefix === IP4_PREFIX_MAX - 1 ? 2
    : total - 2

  const wildcardNum = ~ip4ToNum(netmask) & UINT32_MAX
  const startNum = ip4ToNum(startArr)
  const endNum = ip4ToNum(endArr)

  let first: number
  let last: number
  if (total === 1) {
    // for prefix === 32
    first = last = startNum
  } else if (total === 2) {
    // for prefix === 31
    first = startNum
    last = endNum
  } else {
    first = startNum + 1
    last = endNum - 1
  }

  return disassembledCidr(
    {
      version: 4,
      ip: ipArr,
      prefix,
      netmask,
      wildcard: isResultForArr ? (numToIp4Arr(wildcardNum) as IpNetmaskArr) : (numToIp4(wildcardNum) as IpNetmask),
      network: range[0],
      broadcast: total > 2 ? range[1] : null,
      total,
      hosts,
      first: isResultForArr ? numToIp4Arr(first)! : numToIp4(first)!,
      last: isResultForArr ? numToIp4Arr(last)! : numToIp4(last)!,
    },
    isResultForArr,
  )
}

export type Cidr4Pool = DisassembledCidr4 & {
  start: Ip4
  end: Ip4
}

export type Cidr4PoolArr = DisassembledCidr4Arr & {
  start: Ip4Arr
  end: Ip4Arr
}

export function calculateCidr4Pool<T extends Maybe<undefined | CidrRaw | CidrArrRaw>>(
  arg: T,
  offset: number,
  limit: number,
): T extends null | undefined ? null
: T extends Cidr4 ? Cidr4Pool
: T extends Cidr4Arr ? Cidr4PoolArr
: T extends CidrRaw ? Cidr4Pool | null
: T extends CidrArrRaw ? Cidr4PoolArr | null
: Maybe<Cidr4Pool | Cidr4PoolArr>
export function calculateCidr4Pool(
  arg: Maybe<undefined | CidrRaw | CidrArrRaw>,
  offset: number,
  limit: number,
): Maybe<Cidr4Pool | Cidr4PoolArr> {
  const cidr = disassembleCidr(arg)

  if (!cidr || cidr.version !== 4) return null

  const isResultForArr = isArray(arg)
  const netNum = ip4ToNum(cidr.network)
  const ipNum = ip4ToNum(cidr.ip)
  const firstNum = ip4ToNum(cidr.first)
  const lastNum = ip4ToNum(cidr.last)

  let poolStartNum = netNum + offset
  if (poolStartNum < firstNum) poolStartNum = firstNum
  if (poolStartNum === ipNum) poolStartNum++

  let poolEndNum = poolStartNum + limit - 1
  if (poolEndNum > lastNum) poolEndNum = lastNum
  if (poolEndNum === ipNum) poolEndNum--

  if (ipNum >= poolStartNum && ipNum <= poolEndNum) {
    warn(`calculateCidr4Pool: address ${isArray(cidr.ip) ? arrtoip(cidr.ip) : cidr.ip} inside range`)
    return null
  }

  if (poolStartNum > poolEndNum) {
    warn('calculateCidr4Pool: network too small')
    return null
  }

  return {
    ...cidr,
    start: isResultForArr ? numToIp4Arr(poolStartNum)! : numToIp4(poolStartNum)!,
    end: isResultForArr ? numToIp4Arr(poolEndNum)! : numToIp4(poolEndNum)!,
  } as Cidr4Pool | Cidr4PoolArr
}

export function isCidrSubset(cidrA: Cidr4 | Cidr4Arr, cidrB: Cidr4 | Cidr4Arr): boolean
export function isCidrSubset(cidrA: Cidr6 | Cidr6Arr, cidrB: Cidr6 | Cidr6Arr): boolean
export function isCidrSubset(cidrA: CidrRaw | CidrArrRaw, cidrB: CidrRaw | CidrArrRaw): boolean
export function isCidrSubset(cidrA: CidrRaw | CidrArrRaw, cidrB: CidrRaw | CidrArrRaw): boolean {
  const rangeA = getCidrRange(cidrA)
  const rangeB = getCidrRange(cidrB)

  if (!rangeA || !rangeB) return false

  if (isIp4RangeLike(rangeA) && isIp4RangeLike(rangeB)) {
    return compareIps(rangeB[0], rangeA[0]) <= 0 && compareIps(rangeA[1], rangeB[1]) <= 0
  }

  if (isIp6RangeLike(rangeA) && isIp6RangeLike(rangeB)) {
    return compareIps(rangeB[0], rangeA[0]) <= 0 && compareIps(rangeA[1], rangeB[1]) <= 0
  }

  return false
}

export function isCidrContainsIp<C extends Maybe<undefined | CidrRaw | CidrArrRaw>>(
  cidr: C,
  ip: C extends Cidr4 | Cidr4Arr ? Ip4 | Ip4Arr
  : C extends Cidr6 | Cidr6Arr ? Ip6 | Ip6Arr
  : C extends CidrRaw | CidrArrRaw ? IpRaw | IpArrRaw
  : Ip | IpArr,
): boolean
export function isCidrContainsIp(cidr: Maybe<undefined | CidrRaw | CidrArrRaw>, ip: IpRaw | IpArrRaw): boolean {
  const range = getCidrRange(cidr)
  if (!range) return false

  return isIpInRange(ip, range)
}
