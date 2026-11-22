/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TStrictEmptyObject, TUnknownObject } from '@aak-core/types'
import type { DeclareHandler } from '@types-ubus/ubus/types'
import type { TUbusNetifdValidate } from './network'

export interface IUbusMethodsNetworkWireless {
  /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=e2aa3f80b7e1493ffe7eafda6808604fdb5c243c;hb=refs/heads/openwrt-23.05#l1355  */
  'network.wireless': {
    up: DeclareHandler<{ device?: string }, null>

    down: DeclareHandler<{ device?: string }, null>

    reconf: DeclareHandler<{ device?: string }, null>

    status: DeclareHandler<
      { device?: string },
      {
        [deviceName: string]: {
          up: boolean
          pending: boolean
          autostart: boolean
          disabled: boolean
          retry_setup_failed: boolean
          config: unknown
          interfaces: Array<{
            section?: string
            ifname?: string
            config: unknown
            vlans: Array<{
              section?: string
              ifname?: string
              config: unknown
            }>
            stations: Array<{
              section?: string
              config: unknown
            }>
          }>
        }
      }
    >

    notify:
      | DeclareHandler<
          {
            device: string
            command: NOTIFY_CMD_UP
            data: TStrictEmptyObject
          },
          null
        >
      | DeclareHandler<
          {
            device: string
            command: NOTIFY_CMD_SET_DATA
          } & (
            | { data: TUnknownObject }
            | {
                interface: string
                data: { ifname?: string }
              }
            | {
                vlan: string
                data: { ifname?: string }
              }
          ),
          null
        >
      | DeclareHandler<
          {
            device: string
            command: NOTIFY_CMD_PROCESS_ADD
            data: {
              exe: string
              pid: number
              required?: boolean
              keep?: boolean
            }
          },
          null
        >
      | DeclareHandler<
          {
            device: string
            command: NOTIFY_CMD_PROCESS_KILL_ALL
            data: {
              signal?: number
              immediate?: boolean
            }
          },
          null
        >
      | DeclareHandler<
          {
            device: string
            command: NOTIFY_CMD_SET_RETRY
            data: {
              retry?: number
            }
          },
          null
        >

    get_validate: DeclareHandler<
      { device?: string },
      {
        [deviceName: string]: {
          device: TUbusNetifdValidate
          interface: TUbusNetifdValidate
        }
      }
    >
  }
}

export type NOTIFY_CMD_UP = 0
export type NOTIFY_CMD_SET_DATA = 1
export type NOTIFY_CMD_PROCESS_ADD = 2
export type NOTIFY_CMD_PROCESS_KILL_ALL = 3
export type NOTIFY_CMD_SET_RETRY = 4
