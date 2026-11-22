/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe, Prettify } from '@aak-core/types'
import type { DeclareHandler } from '@types-ubus/ubus/types'

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/root/usr/share/rpcd/ucode/luci;h=056db549c47a856f7dd170d098f7ce273130e653;hb=HEAD#l48
 */
export interface IUbusMethodsLuci {
  // todo some methods unexists in 24.10
  luci: {
    getVersion: DeclareHandler<
      null,
      {
        revision: string
        branch: string
      }
    >

    getInitList: DeclareHandler<
      { name?: string },
      MaybeErrorRes<{
        index: number | null
        stop: number | null
        enabled: boolean
      }>
    >

    setInitAction: DeclareHandler<
      {
        name: string
        action: 'enable' | 'disable' | 'start' | 'stop' | 'restart' | 'reload'
      },
      MaybeErrorRes<{ result: boolean }>
    >

    getUnixtime: DeclareHandler<null, { result: number }>

    setLocaltime: DeclareHandler<{ localtime?: Maybe<number> }, { result: Maybe<number> }>

    getTimezones: DeclareHandler<
      null,
      {
        [zone: string]: {
          tzstring: string
          active?: true
        }
      }
    >

    getLEDs: DeclareHandler<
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

    getUSBDevices: DeclareHandler<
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

    getConntrackHelpers: DeclareHandler<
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

    getFeatures: DeclareHandler<null, TFeatures>

    getSwconfigFeatures: DeclareHandler<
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

    getSwconfigPortState: DeclareHandler<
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

    setPassword: DeclareHandler<
      {
        username: string
        password: string
      },
      {
        result: boolean
      }
    >

    getBlockDevices: DeclareHandler<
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

    setBlockDetect: DeclareHandler<
      null,
      {
        result: boolean
      }
    >

    getMountPoints: DeclareHandler<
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
      | DeclareHandler<
          {
            mode: 'interface' | 'wireless'
            device: string
          },
          MaybeErrorRes<{
            result: Array<[number, number, number, number, number]>
          }>
        >
      | DeclareHandler<
          {
            mode: 'conntrack' | 'load'
            device?: undefined
          },
          MaybeErrorRes<{
            result: Array<[number, number, number, number]>
          }>
        >

    getConntrackList: DeclareHandler<
      null,
      {
        result: TConntrackListItem[]
      }
    >

    getProcessList: DeclareHandler<
      null,
      {
        result: TProcessListItem[]
      }
    >

    getBuiltinEthernetPorts: DeclareHandler<
      null,
      {
        result: Array<{
          role: 'lan' | 'wan' | 'unknown'
          device: string
        }>
      }
    >

    packageVersionCheck: DeclareHandler<{ name?: ISystem['packages'] }, { result: string }>
  }
}

export type MaybeErrorRes<T = {}> =
  | T
  | {
      error: string
    }

export type TFeaturesNames =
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

export type TWifiFeaturesNames = 'eap' | '11ac' | '11ax' | '11be' | '11r' | 'acs' | 'sae' | 'owe' | 'suiteb192' | 'wep' | 'wps' | 'ocv'

// prettier-ignore
export type TFeatures = Prettify<
  & Record<TFeaturesNames, boolean>
  & {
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

export type TProcessListItem = {
  PID: string
  PPID: string
  USER: string
  STAT: string
  VSZ: string
  '%MEM': string
  '%CPU': string
  COMMAND: string
}

// prettier-ignore
export type TConntrackListItem =
  & {
    bytes: number
    packets: number
    layer3: string
    layer4: string
    timeout: number
    src: string | null
    dst: string | null
    sport: number
    dport: number
  }
  & { [k: string]: string }
