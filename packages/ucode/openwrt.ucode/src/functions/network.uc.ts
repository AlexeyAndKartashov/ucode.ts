/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TIfaceStatusDump, TUbusNetworkInterface } from '@types-ubus/netifd/network.interface'
import type { Maybe } from 'loudash.ucode/types'
import { type Cidr4Prefix, type Cidr6Prefix, type Hostname, IP4_START, IP6_START, cidr2arr, isIp6LinkLocal, isIp6Ula } from 'address.ucode'
import { find, findMap, isNonNullable } from 'loudash.ucode'
import { ubus } from 'ucode-mod/ubus'

let __NETWORK_CACHE: TUbusNetworkInterface['dump']['res'] | null = null

function getNetworkDump() {
  if (!__NETWORK_CACHE) {
    const [err, cache] = ubus.flatry(() => ubus.connect()?.call('network.interface', 'dump', {}) ?? null)
    if (err) die(err)

    __NETWORK_CACHE = cache
  }
  return __NETWORK_CACHE?.interface ?? []
}

/**
 * Flush the internal value cache to force re-reading values from ubus
 */
export function networkFlushCache(): void {
  __NETWORK_CACHE = null
}

function getInterfaceStatus<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<TIfaceStatusDump>
function getInterfaceStatus(ifname: Maybe<undefined | string>): Maybe<TIfaceStatusDump> {
  if (!ifname) return null
  return find(getNetworkDump(), (iface) => iface.interface === ifname)
}

/**
 * Determine first IPv4 address of given logical interface
 */
export function networkGetIpAddr<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<Ip4>
export function networkGetIpAddr(ifname: Maybe<undefined | string>): Maybe<Ip4> {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return null

  const addr = iface['ipv4-address']?.[0]?.address

  return (addr as Ip4) ?? null
}

/**
 * Determine all IPv4 addresses of given logical interface
 */
export function networkGetIpAddrs(ifname: Maybe<undefined | string>): Ip4[] {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return []

  return filter(
    map(iface['ipv4-address'] ?? [], (ip) => ip.address as Ip4),
    isNonNullable,
  )
}

/**
 * Determine first IPv6 address of given logical interface
 */
export function networkGetIpAddr6<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<Ip6>
export function networkGetIpAddr6(ifname: Maybe<undefined | string>): Maybe<Ip6> {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return null

  const addr = iface['ipv6-address']?.[0]?.address ?? iface['ipv6-prefix-assignment']?.[0]?.['local-address']?.address ?? null

  return (addr as Ip6) ?? null
}

/**
 * Determine all IPv6 addresses of given logical interface
 */
export function networkGetIpAddrs6(ifname: Maybe<undefined | string>): Ip6[] {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return []

  return filter(
    [
      ...map(iface['ipv6-address'] ?? [], (ip) => ip.address as Ip6),
      ...map(iface['ipv6-prefix-assignment'] ?? [], (ip) => (ip['local-address'].address ? (ip['local-address'].address as Ip6) : null)),
    ],
    isNonNullable,
  )
}

/**
 * Determine all IP addresses of given logical interface
 */
export function networkGetIpAddrsAll(ifname: Maybe<undefined | string>): Ip[] {
  return [...networkGetIpAddrs(ifname), ...networkGetIpAddrs6(ifname)]
}

/**
 * Determine first IPv4 subnet of given logical interface
 */
export function networkGetSubnet<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<Cidr4Prefix>
export function networkGetSubnet(ifname: Maybe<undefined | string>): Maybe<Cidr4Prefix> {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return null

  const ip = iface['ipv4-address']?.[0]
  if (!ip) return null

  return `${ip.address}/${ip.mask}` as Cidr4Prefix
}

/**
 * Determine all IPv4 subnets of given logical interface
 */
export function networkGetSubnets(ifname: Maybe<undefined | string>): Cidr4Prefix[] {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return []

  return filter(
    map(iface['ipv4-address'] ?? [], (ip) => `${ip.address}/${ip.mask}` as Cidr4Prefix),
    isNonNullable,
  )
}

/**
 * Determine all IPv6 subnets of given logical interface
 */
export function networkGetSubnets6(ifname: Maybe<undefined | string>): Cidr6Prefix[] {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return []

  return filter(
    [
      ...map(iface['ipv6-address'] ?? [], (ip) => `${ip.address}/${ip.mask}` as Cidr6Prefix),
      ...map(iface['ipv6-prefix-assignment'] ?? [], (ip) =>
        ip['local-address'].address ? (`${ip['local-address'].address}/${ip.mask}` as Cidr6Prefix) : null,
      ),
    ],
    isNonNullable,
  )
}

/**
 * Determine first IPv6 subnet of given logical interface
 * GUA > ULA > Link-Local
 */
export function networkGetSubnet6<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<Cidr6Prefix>
export function networkGetSubnet6(ifname: Maybe<undefined | string>): Maybe<Cidr6Prefix> {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return null

  let firstPrio: Cidr6Prefix | null = null
  let secondPrio: Cidr6Prefix | null = null

  const subnets = networkGetSubnets6(ifname)
  for (const cidr of subnets) {
    const [ip] = cidr2arr(cidr)

    const isLinkLocal = isIp6LinkLocal(ip)
    const isUla6 = isIp6Ula(ip)

    if (!firstPrio && !isLinkLocal && !isUla6) {
      firstPrio = cidr
      break
    }
    if (!secondPrio && !isLinkLocal) {
      secondPrio = cidr
    }
  }

  return firstPrio ?? secondPrio ?? subnets[0] ?? null
}

/**
 * Determine first IPv6 prefix of given logical interface
 */
export function networkGetPrefix6<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<Cidr6Prefix>
export function networkGetPrefix6(ifname: Maybe<undefined | string>): Maybe<Cidr6Prefix> {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return null

  const ip = iface['ipv6-prefix']?.[0]
  if (!ip) return null

  return `${ip.address}/${ip.mask}` as Cidr6Prefix
}

/**
 * Determine all IPv6 prefixes of given logical interface
 */
export function networkGetPrefixes6(ifname: Maybe<undefined | string>): Cidr6Prefix[] {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return []

  return filter(
    map(iface['ipv6-prefix'] ?? [], (ip) => `${ip.address}/${ip.mask}` as Cidr6Prefix),
    isNonNullable,
  )
}

/**
 * Determine first IPv6 prefix assignment of given logical interface
 */
export function networkGetPrefixAssignment6<I extends Maybe<undefined | string>>(
  ifname: I,
): I extends null | undefined ? null : Maybe<Cidr6Prefix>
export function networkGetPrefixAssignment6(ifname: Maybe<undefined | string>): Maybe<Cidr6Prefix> {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return null

  const ip = iface['ipv6-prefix-assignment']?.[0]
  if (!ip) return null

  return `${ip.address}/${ip.mask}` as Cidr6Prefix
}

/**
 * Determine all IPv6 prefix assignments of given logical interface
 */
export function networkGetPrefixAssignments6(ifname: Maybe<undefined | string>): Cidr6Prefix[] {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return []

  return filter(
    map(iface['ipv6-prefix-assignment'] ?? [], (ip) => `${ip.address}/${ip.mask}` as Cidr6Prefix),
    isNonNullable,
  )
}

/**
 * Determine IPv4 gateway of given logical interface
 */
export function networkGetGateway(ifname: Maybe<undefined | string>, considerInactive = false): Maybe<Ip4> {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return null

  const target = IP4_START

  let gw = findMap(iface.route, (r) => (r.target === target && !r.table ? (r.nexthop as Ip4) : null))

  if (!gw && considerInactive) {
    gw = findMap(iface.inactive.route, (r) => (r.target === target && !r.table ? (r.nexthop as Ip4) : null))
  }

  return gw
}

/**
 * Determine IPv4 gateway of given logical interface
 */
export function networkGetGateway6<I extends Maybe<undefined | string>>(
  ifname: I,
  considerInactive?: boolean,
): I extends null | undefined ? null : Maybe<Ip6>
export function networkGetGateway6(ifname: Maybe<undefined | string>, considerInactive = false): Maybe<Ip6> {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return null

  const target = IP6_START

  let gw = findMap(iface.route, (r) => (r.target === target && !r.table ? (r.nexthop as Ip6) : null))

  if (!gw && considerInactive) {
    gw = findMap(iface.inactive.route, (r) => (r.target === target && !r.table ? (r.nexthop as Ip6) : null))
  }

  return gw
}

/**
 * Determine the DNS servers of the given logical interface
 */
export function networkGetDnsServer(ifname: Maybe<undefined | string>, considerInactive = false): Ip[] {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return []

  const servers = (iface['dns-server'] ?? []) as Ip[]

  return (
    length(servers) ? servers
    : considerInactive ? (iface.inactive['dns-server'] as Ip[])
    : []
  )
}

/**
 * Determine the domains of the given logical interface
 */
export function networkGetDnsSearch(ifname: Maybe<undefined | string>, considerInactive = false): Hostname[] {
  const iface = getInterfaceStatus(ifname)
  if (!iface?.up) return []

  const servers = (iface['dns-search'] ?? []) as Hostname[]

  return (
    length(servers) ? servers
    : considerInactive ? (iface.inactive['dns-search'] as Hostname[])
    : []
  )
}

function networkGetWanInterfaceName(ipVersion: 4 | 6 = 4, considerInactive = false): Maybe<string> {
  const ifaces = getNetworkDump()

  const target = ipVersion === 4 ? IP4_START : IP6_START

  // const result
  let inactiveIfaceName: string | null = null
  const ifaceName = findMap(ifaces, (iface) => {
    if (!iface?.up) return null

    if (find(iface.route, (r) => r.target === target && !r.table)) {
      return iface.interface
    }
    if (considerInactive && !inactiveIfaceName && find(iface.inactive.route, (r) => r.target === target && !r.table)) {
      inactiveIfaceName = iface.interface
    }

    return null
  })

  return ifaceName ?? (considerInactive ? inactiveIfaceName : null)
}

/**
 * Find the logical interface which holds the current IPv4 default route
 */
export const networkFindWan = (considerInactive?: boolean): Maybe<string> => networkGetWanInterfaceName(4, considerInactive)

/**
 * Find the logical interface which holds the current IPv6 default route
 */
export const networkFindWan6 = (considerInactive?: boolean): Maybe<string> => networkGetWanInterfaceName(6, considerInactive)

/**
 * Test whether the given logical interface is running
 */
export function networkIsUp<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : boolean
export function networkIsUp(ifname: Maybe<undefined | string>): boolean {
  const iface = getInterfaceStatus(ifname)
  return !!iface?.up
}

/**
 * Determine the protocol of the given logical interface (`static`, `dhcp`, `pppoe`, etc)
 */
export function networkGetProtocol<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<string>
export function networkGetProtocol(ifname: Maybe<undefined | string>): Maybe<string> {
  return getInterfaceStatus(ifname)?.proto ?? null
}

/**
 * Determine the uptime of the given logical interface
 */
export function networkGetUptime<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<number>
export function networkGetUptime(ifname: Maybe<undefined | string>): Maybe<number> {
  const iface = getInterfaceStatus(ifname)
  return iface?.up ? iface.uptime : null
}

/**
 * Determine the metric of the given logical interface
 */
export function networkGetMetric<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<number>
export function networkGetMetric(ifname: Maybe<undefined | string>): Maybe<number> {
  const iface = getInterfaceStatus(ifname)
  return iface?.up ? iface.metric : null
}

/**
 * Determine the layer 3 linux network device of the given logical interface (`pppoe-wan` or `br-lan` for example)
 * This name is used in traffic filtering rules
 */
export function networkGetDevice<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<string>
export function networkGetDevice(ifname: Maybe<undefined | string>): Maybe<string> {
  const iface = getInterfaceStatus(ifname)
  return iface?.up ? (iface.l3_device ?? null) : null
}

/**
 * Determine the layer 2 linux network device of the given logical interface (`eth0` for example)
 */
export function networkGetPhysdev<I extends Maybe<undefined | string>>(ifname: I): I extends null | undefined ? null : Maybe<string>
export function networkGetPhysdev(ifname: Maybe<undefined | string>): Maybe<string> {
  return getInterfaceStatus(ifname)?.device ?? null
}

function setDeviceState(devName: Maybe<undefined | string>, defer: boolean): boolean {
  if (!devName) return false

  const [err] = ubus.flatry(() => ubus.connect()?.call('network.device', 'set_state', { name: devName, defer }))
  if (err) die(err)

  return true
}

/**
 * Defer netifd actions on the given linux network device
 */
export function networkDeferDevice<I extends Maybe<undefined | string>>(devName: I): I extends null | undefined ? false : boolean
export function networkDeferDevice(devName: Maybe<undefined | string>): boolean {
  return setDeviceState(devName, true)
}

/**
 * Continue netifd actions on the given linux network device
 */
export function networkReadyDevice<I extends Maybe<undefined | string>>(devName: I): I extends null | undefined ? false : boolean
export function networkReadyDevice(devName: Maybe<undefined | string>): boolean {
  return setDeviceState(devName, false)
}
