/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Prettify, TUnknownObject } from '@aak-core/types'
import type { IIwinfoHardware, IWINFO_80211_NAMES, IWINFO_OPMODE_NAMES, TIwinfoEncription } from '@types-ubus/rpcd-mod-iwinfo/iwinfo'
import type { DeclareHandler } from '@types-ubus/ubus/types'

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=libs/rpcd-mod-luci/src/luci.c;h=7cb56ae2afa56965dbc5d1728e616842dd1c4ddb;hb=HEAD#l2016
 */

export interface IUbusMethodsLuciRpc {
  'luci-rpc': {
    getNetworkDevices: DeclareHandler<
      null,
      {
        [deviceName: TDeviceName]: TNetworkDevice
      }
    >

    getWirelessDevices: DeclareHandler<
      null,
      {
        [deviceName: TDeviceName]: TNetworkDeviceWireless
      }
    >

    getHostHints: DeclareHandler<
      null,
      {
        [k: string]: {
          ipaddrs: string[]
          ip6addrs: string[]
          name?: string
        }
      }
    >

    getDUIDHints: DeclareHandler<
      null,
      {
        [duid: string]: {
          ip6addr: string
          ip6addrs: string[]
          hostname?: string
          macaddr?: string
        }
      }
    >

    getBoardJSON: DeclareHandler<null, TUnknownObject>

    getDHCPLeases:
      | DeclareHandler<
          {
            family?: 0 | undefined
          },
          {
            dhcp_leases: TDhcpLeases<AF_INET>
            dhcp6_leases: TDhcpLeases<AF_INET6>
          }
        >
      | DeclareHandler<
          {
            family: AF_INET
          },
          {
            dhcp_leases: TDhcpLeases<AF_INET>
          }
        >
      | DeclareHandler<
          {
            family: AF_INET6
          },
          {
            dhcp6_leases: TDhcpLeases<AF_INET6>
          }
        >
  }
}

export type TDeviceName = string

export type TNetworkDevice = {
  name: TDeviceName
  master?: string
  wireless: boolean
  up: boolean
  mtu?: number
  qlen?: number
  devtype: string
  ipaddrs: TNetworkDeviceIpAddr[]
  ip6addrs: TNetworkDeviceIpAddr[]
  mac?: string
  type: number
  ifindex: number
  parent?: string
  stats: {
    /** uint64 */
    rx_bytes: number
    /** uint64 */
    tx_bytes: number
    /** uint64 */
    tx_errors: number
    /** uint64 */
    rx_errors: number
    /** uint64 */
    tx_packets: number
    /** uint64 */
    rx_packets: number
    /** uint64 */
    multicast: number
    /** uint64 */
    collisions: number
    /** uint64 */
    rx_dropped: number
    /** uint64 */
    tx_dropped: number
  }
  flags: {
    up: boolean
    broadcast: boolean
    promisc: boolean
    loopback: boolean
    noarp: boolean
    multicast: boolean
    pointtopoint: boolean
  }
  link: {
    speed?: number
    duplex?: string
    carrier: boolean
    changes: number
    up_count: number
    down_count: number
  }
} & (
  | {}
  | {
      ports: string[]
      id: string
      stp: boolean
    }
)

export type TNetworkDeviceIpAddr = {
  address: string
  netmask: string
  remote?: string
  broadcast?: string
}

// prettier-ignore
export type TNetworkDeviceWireless = Prettify<
  & (
    | {}
    | TDeviceIwinfo<true>
  )
  & {
    // todo: fields from `ubus call network.wireless status`
    // [k: Exclude<string, 'iwinfo'>]: unknown
  }
  & {
    interfaces?: Array<
      & (
        | {}
        | TDeviceIwinfo<false>
      )
      & {
        // todo: fields from `ubus call network.wireless status`
        // [k: Exclude<string, 'iwinfo'>]: unknown
      }
    >
  }
>

// prettier-ignore
export type TDeviceIwinfo<PhyOnly extends boolean> = {
  iwinfo:
    & {
      signal: number
      noise: number
      channel: number
      country: string
      phy: string
      txpower: number
      txpower_offset: number
      frequency: number
      frequency_offset: number

      hwmodes?: IWINFO_80211_NAMES[]
      hwmodes_text?: string
      hardware?: IIwinfoHardware
    }
    & (
      PhyOnly extends true
        ? unknown
        : {
            quality: number
            quality_max: number
            bitrate: number
            mode?: IWINFO_OPMODE_NAMES
            ssid: string
            bssid: string
            encription?: TIwinfoEncription
          }
      )
}

export type AF_INET = 4
export type AF_INET6 = 6

// prettier-ignore
export type TDhcpLeases<Type extends AF_INET | AF_INET6> = Prettify<
  & {
    expires: false | number
    hostname?: string
    macaddr?: string
    duid?: string
    iaid?: string
  }
  & (
    Type extends AF_INET
      ? { ipaddr: string }
      : {
          ip6addr: string
          ip6addrs: string[]
        }
    )
>
