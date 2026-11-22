/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-owrt/owrt" />
import type { Prettify } from '@aak-core/types'
import type { DeclareHandler } from '@types-ubus/ubus/types'

export interface IUbusMethodsNetworkDevice {
  /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l409 */
  'network.device': {
    status:
      | DeclareHandler<
          {
            name?: undefined
          },
          TDeviceStatusDump
        >
      | DeclareHandler<
          {
            name: string
          },
          Record<string, TDeviceStatusDump>
        >

    set_alias: DeclareHandler<
      {
        alias: string[]
        device?: string
      },
      null
    >

    set_state: DeclareHandler<
      {
        name: string
        defer?: boolean
        auth_status?: boolean
        auth_vlans?: string[]
      },
      null
    >

    stp_init: DeclareHandler<null, null>
  }
}

export interface IUbusNotificationsNetworkDevice {
  /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l424 */
  'network.device': {
    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=bridge.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l356 */
    stp_init: DeclareHandler<
      {
        name: ISystem['interfaces']
        proto?: string
        forward_delay: number
        hello_time: number
        max_age: number
        ageing_time?: number
      },
      null
    >

    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=device.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l682 */
    add: DeclareHandler<TUbusDeviceNotificationsArgs, null>

    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=device.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l682 */
    remove: DeclareHandler<TUbusDeviceNotificationsArgs, null>

    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=device.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l682 */
    up: DeclareHandler<TUbusDeviceNotificationsArgs, null>

    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=device.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l682 */
    down: DeclareHandler<TUbusDeviceNotificationsArgs, null>

    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=device.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l682 */
    auth_up: DeclareHandler<TUbusDeviceNotificationsArgs, null>

    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=device.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l682 */
    link_up: DeclareHandler<TUbusDeviceNotificationsArgs, null>

    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=device.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l682 */
    link_down: DeclareHandler<TUbusDeviceNotificationsArgs, null>

    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=device.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l682 */
    topo_change: DeclareHandler<TUbusDeviceNotificationsArgs, null>
  }
}

export type TUbusDeviceNotificationsArgs = {
  name: string
  auth_status: boolean
  present: boolean
  active: boolean
  link_active: boolean
}

// prettier-ignore
export type TDeviceStatusDump = Prettify<
  & {
    external: boolean
    type: string
  }
  & (
    | { present: false }
    | (
      & {
          present: true
          up: boolean
          carrier: boolean
          auth_status: boolean
          tags?: unknown

          conduit?: string
          mtu?: number
          mtu6?: number
          macaddr?: string
          txqueuelen?: number
          ipv6?: boolean
          ip6segmentrouting?: boolean
          promisc?: boolean
          rpfilter?: number
          acceptlocal?: boolean
          igmpversion?: number
          mldversion?: number
          neigh4reachabletime?: number
          neigh6reachabletime?: number
          neigh4gcstaletime?: number
          neigh6gcstaletime?: number
          neigh4locktime?: number
          dadtransmits?: number
          multicast_to_unicast?: boolean
          multicast_router?: number
          multicast_fast_leave?: boolean
          multicast?: boolean
          learning?: boolean
          unicast_flood?: boolean
          sendredirects?: boolean
          drop_v4_unicast_in_l2_multicast?: boolean
          drop_v6_unicast_in_l2_multicast?: boolean
          drop_gratuitous_arp?: boolean
          drop_unsolicited_na?: boolean
          arp_accept?: boolean
          auth?: boolean
          gro?: boolean
          eee?: boolean
          statistics: IDeviceStatsDump
        }
        & IDeviceDataDump
      )
  )
>

export type IDeviceDataDump =
  | TDeviceDataDumpSystem
  | IDeviceDataDumpBridge
  | IDeviceDataDumpExtDev
  | IDeviceDataDumpMacVlan
  | IDeviceDataDumpVeth
  | IDeviceDataDumpVlanDev
  | IDeviceDataDumpVrf

export type IDeviceStatsDump = IDeviceStatsDumpSystem | IDeviceStatsDumpExtDev

export type TDeviceDataDumpSystem = {
  /**
   * - `-H`: half
   * - `-F`: full
   *
   * @example
   * ```
   * ['10baseT-H', '10baseT-F', '100baseT-H', '100baseT-F', '1000baseT-F', '2500baseT-F']
   * ```
   */
  'link-advertising': string[]

  /**
   * - `-H`: half
   * - `-F`: full
   *
   * @example
   * ```
   * ['10baseT-H', '10baseT-F', '100baseT-H', '100baseT-F', '1000baseT-F', '2500baseT-F']
   * ```
   */
  'link-partner-advertising': string[]

  /**
   * - `-H`: half
   * - `-F`: full
   *
   * @example
   * ```
   * ['10baseT-H', '10baseT-F', '100baseT-H', '100baseT-F', '1000baseT-F', '2500baseT-F']
   * ```
   */
  'link-supported': string[]

  /**
   * - `H`: half
   * - `F`: full
   *
   * @example `1000-F`
   */
  speed?: string

  autoneg: boolean

  // prettier-ignore
  'flow-control': Prettify<
    & {
      supported: Array<'pause' | 'asym_pause'>
      'link-partner-advertising'?: Array<'pause' | 'asym_pause'>
    }
    & (
      | {
          autoneg: true
          'link-advertising': Array<'pause' | 'asym_pause'>
          negotiated: Array<'rx' | 'tx'>
        }
      | {
          autoneg: false
          selected: Array<'rx' | 'tx'>
        }
    )
  >

  'hw-tc-offload': boolean
  devtype?: string
}

export interface IDeviceStatsDumpSystem {
  collisions: number
  rx_frame_errors: number
  tx_compressed: number
  multicast: number
  rx_length_errors: number
  tx_dropped: number
  rx_bytes: number
  rx_missed_errors: number
  tx_errors: number
  rx_compressed: number
  rx_over_errors: number
  tx_fifo_errors: number
  rx_crc_errors: number
  rx_packets: number
  tx_heartbeat_errors: number
  rx_dropped: number
  tx_aborted_errors: number
  tx_packets: number
  rx_errors: number
  tx_bytes: number
  tx_window_errors: number
  rx_fifo_errors: number
  tx_carrier_errors: number
}

// bridge_dump_info
export interface IDeviceDataDumpBridge extends TDeviceDataDumpSystem {
  'bridge-members': string[]
  'bridge-attributes': {
    stp: boolean
    forward_delay: number
    priority: number
    ageing_time: number
    hello_time: number
    max_age: number
    igmp_snooping: boolean
    bridge_empty: boolean
    multicast_querier: boolean
    hash_max: number
    robustness: number
    query_interval: number
    query_response_interval: number
    last_member_interval: number
    vlan_filtering: boolean
    stp_kernel: boolean
    stp_proto?: string
  }
  'bridge-vlans'?: Array<{
    id: number
    local: boolean
    ports: string[]
  }>
}

// extdev_dump_info
export interface IDeviceDataDumpExtDev {
  [k: string]: unknown
}

// extdev_dump_stats
export interface IDeviceStatsDumpExtDev {
  [k: string]: unknown
}

export interface IDeviceDataDumpMacVlan extends TDeviceDataDumpSystem {
  parent: string
}

export interface IDeviceDataDumpVeth extends TDeviceDataDumpSystem {
  peer?: string
}

export interface IDeviceDataDumpVlanDev extends TDeviceDataDumpSystem {
  parent: string
  vid: number
  ingress_qos_mapping: Array<{
    from: number
    to: number
  }>
  egress_qos_mapping: Array<{
    from: number
    to: number
  }>
}

export interface IDeviceDataDumpVrf extends TDeviceDataDumpSystem {
  'vrf-members': string[]
}
