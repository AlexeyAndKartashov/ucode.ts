/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-owrt/owrt" />
import type { Prettify, TUnknownObject } from '@aak-core/types'
import type { DeclareHandler } from '@types-ubus/ubus/types'

export interface IUbusMethodsNetworkInterface {
  /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l1116 */
  'network.interface': TUbusNetworkInterface<true>

  /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l1250 */
  [k: `network.interface.${ISystem['interfaces']}`]: TUbusNetworkInterface
}

export interface IUbusNotificationsNetworkInterface {
  /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l1240 */
  'network.interface': IUbusNetworkInterfaceNotifications

  /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l1241 */
  [k: `network.interface.${ISystem['interfaces']}`]: IUbusNetworkInterfaceNotifications
}

export interface IUbusEventsNetworkInterface {
  /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l1230 */
  'network.interface': {
    action: 'ifup' | 'ifdown'
    interface: string
  }
}

export type IUbusNetworkInterfaceNotifications = {
  [k in 'interface.update' | 'interface.down']: DeclareHandler<{ interface: string } & TIfaceStatusDump, null>
}

export type TUbusNetworkInterface<
  WithIfaceArg extends boolean = false,
  IFaceArg extends TUnknownObject = WithIfaceArg extends true ? { interface: ISystem['interfaces'] } : {},
> = {
  up: DeclareHandler<IFaceArg, null>

  down: DeclareHandler<IFaceArg, null>

  renew: DeclareHandler<IFaceArg, null>

  status: DeclareHandler<IFaceArg, TIfaceStatusDump>

  prepare: DeclareHandler<
    IFaceArg,
    {
      bridge?: string
    }
  >

  dump: DeclareHandler<
    null,
    {
      interface: Array<{ interface: string } & TIfaceStatusDump>
    }
  >

  add_device: TUbusMethodNetworkDevice<IFaceArg>

  remove_device: TUbusMethodNetworkDevice<IFaceArg>

  notify_proto: DeclareHandler<IFaceArg, null>

  remove: DeclareHandler<IFaceArg, null>

  set_data: DeclareHandler<IFaceArg & TUnknownObject, null>
}

// prettier-ignore
export type TIfaceStatusDump = Prettify<
  & (
    | { up: false }
    | {
        up: true
        uptime: number
        l3_device?: string
        updated?: Array<'addresses' | 'routes' | 'prefixes' | 'data'>
        ip4table?: string
        ip6table?: string
        metric: number
        dns_metric: number
        delegation: boolean
        ip6weight?: number
        'ipv4-address': IIfaceAddress[]
        'ipv6-address': IIfaceAddress[]
        'ipv6-prefix': IIfaceIp6Prefix[]
        'ipv6-prefix-assignment': IIfaceIp6PrefixAssigment[]
        route: IIfaceRoute[]
        'dns-server': string[]
        'dns-search': string[]
        neighbors: IIfaceNeighbor[]
        inactive: {
          'ipv4-address': IIfaceAddress[]
          'ipv6-address': IIfaceAddress[]
          route: IIfaceRoute[]
          'dns-server': string[]
          'dns-search': string[]
          neighbors: IIfaceNeighbor[]
        }
      }
  )
  & {
    pending: boolean
    available: boolean
    autostart: boolean
    dynamic: boolean
    proto?: string
    device?: string
    jail?: string
    jail_device?: string
    tags?: unknown
    data: Prettify<
      & TUnknownObject
      & { zone?: string }
    >
    errors?: Array<{
      subsystem: string
      code: string
      data: string[]
    }>
  }
>

export interface IIfaceAddress {
  address: string
  mask: number
  ptpaddress?: string
  preferred?: number
  class?: string
}

export interface IIfaceIp6Prefix {
  address: string
  mask: number
  preferred?: number
  valid?: number
  class: string
  assigned: {
    [assignName: string]: {
      address: string
      mask: number
    }
  }
}

export interface IIfaceIp6PrefixAssigment {
  address: string
  mask: number
  preferred?: number
  valid?: number
  'local-address': {
    address?: string
    mask?: number
  }
}

export interface IIfaceRoute {
  target: string
  mask: number
  nexthop: string
  type?: number
  proto?: number
  mtu?: number
  metric?: number
  table?: number
  valid?: number
  source: string
}

export interface IIfaceNeighbor {
  mac?: string
  address: string
  proxy: number
  router: number
}

// prettier-ignore
export type TUbusMethodNetworkDevice<IFaceArg extends TUnknownObject> = DeclareHandler<
  & IFaceArg
  & {
    name: 'string'
    'link-ext'?: boolean

    /**
     * `/[0-9]+(-[0-9]+)?(:u?\*?)?/`
     *
     * `0` < `vlan` < `4095`
     *
     * - `u`: `BRVLAN_F_UNTAGGED | BRVLAN_F_PVID`
     * - `*`: `BRVLAN_F_PVID`
     *
     * @example
     * '123'
     * '123:*'
     * '123-1234'
     * '123-1234:u'
     * '123-1234:*'
     * '123-1234:u*'
     *
     * @link https://git.openwrt.org/?p=project/netifd.git;a=blob;f=bridge.c;h=0c5c430e7f6af4045cdbd72afc74c943335e8466;hb=HEAD#l473
     * @see `bridge_dump_port` in `bridge.c`
     */
    vlan?: string[]
  },
  null
>
