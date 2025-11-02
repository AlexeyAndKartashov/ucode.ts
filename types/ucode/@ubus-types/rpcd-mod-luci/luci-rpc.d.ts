import type { UbusMethod } from 'ubus'
import type { Prettify, WholeObjectOrNothing, TUnknownObject } from 'ucode-tsutils'
import type { IIwinfoHardware, TIwinfoEncription, IWINFO_80211_NAMES, IWINFO_OPMODE_NAMES } from '@ubus-types/rpcd-mod-iwinfo'

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=libs/rpcd-mod-luci/src/luci.c;h=7cb56ae2afa56965dbc5d1728e616842dd1c4ddb;hb=HEAD#l2016
 */

declare global {
  interface IUbusMethods {
    'luci-rpc': {
      getNetworkDevices: UbusMethod<
        null,
        {
          [deviceName: TDeviceName]: TNetworkDevice
        }
      >
      getWirelessDevices: UbusMethod<
        null,
        {
          [deviceName: TDeviceName]: TNetworkDeviceWireless
        }
      >
      getHostHints: UbusMethod<
        null,
        {
          [k: string]: {
            ipaddrs: string[]
            ip6addrs: string[]
            name?: string
          }
        }
      >
      getDUIDHints: UbusMethod<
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
      getBoardJSON: UbusMethod<null, TUnknownObject>
      getDHCPLeases:
        | UbusMethod<
            {
              family?: 0 | undefined
            },
            {
              dhcp_leases: TDhcpLeases<AF_INET>
              dhcp6_leases: TDhcpLeases<AF_INET6>
            }
          >
        | UbusMethod<
            {
              family: AF_INET
            },
            {
              dhcp_leases: TDhcpLeases<AF_INET>
            }
          >
        | UbusMethod<
            {
              family: AF_INET6
            },
            {
              dhcp6_leases: TDhcpLeases<AF_INET6>
            }
          >
    }
  }
}

type TDeviceName = string

type TNetworkDevice = {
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
} & WholeObjectOrNothing<{
  ports: string[]
  id: string
  stp: boolean
}>

type TNetworkDeviceIpAddr = {
  address: string
  netmask: string
  remote?: string
  broadcast?: string
}

type TNetworkDeviceWireless = Prettify<
  WholeObjectOrNothing<TDeviceIwinfo<true>> & {
    // todo: fields from `ubus call network.wireless status`
    // [k: Exclude<string, 'iwinfo'>]: unknown
  } & {
    interfaces?: Array<
      WholeObjectOrNothing<TDeviceIwinfo<false>> & {
        // todo: fields from `ubus call network.wireless status`
        // [k: Exclude<string, 'iwinfo'>]: unknown
      }
    >
  }
>

type TDeviceIwinfo<PhyOnly extends boolean> = {
  iwinfo: {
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
  } & (PhyOnly extends true ? {}
  : {
      quality: number
      quality_max: number
      bitrate: number
      mode?: IWINFO_OPMODE_NAMES
      ssid: string
      bssid: string
      encription?: TIwinfoEncription
    })
}

type AF_INET = 4
type AF_INET6 = 6

type TDhcpLeases<Type extends AF_INET | AF_INET6> = Prettify<
  {
    expires: false | number
    hostname?: string
    macaddr?: string
    duid?: string
    iaid?: string
  } & (Type extends AF_INET ?
    {
      ipaddr: string
    }
  : {
      ip6addr: string
      ip6addrs: string[]
    })
>
