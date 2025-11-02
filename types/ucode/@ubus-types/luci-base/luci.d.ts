import type { UbusMethod } from 'ubus'
import type { conntrack_list, process_list } from 'luci.sys'
import type { Prettify } from 'ucode-tsutils'

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/root/usr/share/rpcd/ucode/luci;h=056db549c47a856f7dd170d098f7ce273130e653;hb=HEAD#l48
 */

declare global {
  interface IUbusMethods {
    // todo some methods unexists in 24.10
    luci: {
      getVersion: UbusMethod<
        null,
        {
          revision: string
          branch: string
        }
      >

      getInitList: UbusMethod<
        { name?: string },
        MaybeErrorRes<{
          index: number | null
          stop: number | null
          enabled: boolean
        }>
      >

      setInitAction: UbusMethod<
        {
          name: string
          action: 'enable' | 'disable' | 'start' | 'stop' | 'restart' | 'reload'
        },
        MaybeErrorRes<{ result: boolean }>
      >

      getUnixtime: UbusMethod<null, { result: ReturnType<typeof time> }>

      setLocaltime: UbusMethod<{ localtime?: Parameters<typeof localtime>[0] }, { result: Parameters<typeof localtime>[0] }>

      getTimezones: UbusMethod<
        null,
        {
          [zone: string]: {
            tzstring: string
            active?: true
          }
        }
      >

      getLEDs: UbusMethod<
        null,
        {
          [led: string]: {
            triggers: string[]
            active_trigger?: string
            brightness: number
            max_brightness: number
          }
        }
      >

      getUSBDevices: UbusMethod<
        null,
        {
          devices: Array<{
            id: string
            vid: string
            pid: string
            vendor: string
            product: string
            speed: number
          }>
          ports: Array<{
            port: string
            device: string | null
          }>
        }
      >

      getConntrackHelpers: UbusMethod<
        null,
        {
          result: Array<{
            name: string
            description: string
            module: string
            family: string
            proto: string
            port: string
          }>
        }
      >

      getFeatures: UbusMethod<null, TFeatures>

      getSwconfigFeatures: UbusMethod<
        {
          switch: string
        },
        MaybeErrorRes<{
          switch_title: string | null
          num_vlans: string | null
          min_vid: 1
          vid_option?: string | null
          vlan4k_option?: 'enable_vlan4k'
          vlan_option?: 'enable_vlan'
          learning_option?: 'enable_learning'
          mirror_option?: 'enable_mirror_rx'
          jumbo_option?: 'max_length'
        }>
      >

      getSwconfigPortState: UbusMethod<
        {
          switch: string
        },
        MaybeErrorRes<{
          result: Array<{
            port: number
            duplex: boolean
            speed: number
            link: boolean
            auto: boolean
            rxflow: boolean
            txflow: boolean
          }>
        }>
      >

      setPassword: UbusMethod<
        {
          username: string
          password: string
        },
        {
          result: boolean
        }
      >

      getBlockDevices: UbusMethod<
        null,
        MaybeErrorRes<
          {
            [dev: string]: {
              dev: `/dev/${string}`
              size: number
            } & { [k: string]: string }
          } & {
            [k: `swap:${string}`]: {
              dev: string
              type: 'swap'
              size: number
            }
          }
        >
      >

      setBlockDetect: UbusMethod<
        null,
        {
          result: boolean
        }
      >

      getMountPoints: UbusMethod<
        null,
        MaybeErrorRes<{
          result: Array<{
            device: string
            mount: string
            size: number
            avail: number
            free: number
          }>
        }>
      >

      getRealtimeStats:
        | UbusMethod<
            {
              mode: 'interface' | 'wireless'
              device: string
            },
            MaybeErrorRes<{
              result: Array<[number, number, number, number, number]>
            }>
          >
        | UbusMethod<
            {
              mode: 'conntrack' | 'load'
              device?: undefined
            },
            MaybeErrorRes<{
              result: Array<[number, number, number, number]>
            }>
          >

      getConntrackList: UbusMethod<
        null,
        {
          result: ReturnType<typeof conntrack_list>
        }
      >

      getProcessList: UbusMethod<
        null,
        {
          result: ReturnType<typeof process_list>
        }
      >

      getBuiltinEthernetPorts: UbusMethod<
        null,
        {
          result: Array<{
            role: 'lan' | 'wan' | 'unknown'
            device: string
          }>
        }
      >

      packageVersionCheck: UbusMethod<{ name?: TPackageName }, { result: string }>
    }
  }
}

type MaybeErrorRes<T = {}> =
  | T
  | {
      error: string
    }

type TFeaturesNames =
  | 'firewall'
  | 'firewall4'
  | 'opkg'
  | 'bonding'
  | 'mii_tool'
  | 'offloading'
  | 'br2684ctl'
  | 'swconfig'
  | 'zram'
  | 'sysntpd'
  | 'ipv6'
  | 'dropbear'
  | 'cabundle'
  | 'relayd'
  | 'apk'
  | 'wifi'
  | 'ufpd'
  | 'vrf'
  | 'netifd_vrf'

type TWifiFeaturesNames = 'eap' | '11ac' | '11ax' | '11be' | '11r' | 'acs' | 'sae' | 'owe' | 'suiteb192' | 'wep' | 'wps' | 'ocv'

type TFeatures = Prettify<
  Record<TFeaturesNames, boolean> & {
    hostapd?: Record<TWifiFeaturesNames, boolean> & {
      cli: boolean
    }
    wpasupplicant?: Record<TWifiFeaturesNames, boolean> & {
      cli: boolean
    }
    dnsmasq?: {
      [feature: string]: boolean
    }
    odhcpd:
      | false
      | {
          [feature: string]: boolean
        }
    ipset?: {
      [feature: string]: number
    }
  }
>
