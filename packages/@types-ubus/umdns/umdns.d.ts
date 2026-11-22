/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TUnknownObject } from '@aak-core/types'
import type { DeclareHandler } from '@types-ubus/ubus/types'

export interface IUbusMethodsUmdns {
  /** https://git.openwrt.org/?p=project/mdnsd.git;a=blob;f=ubus.c;h=031955455a9db4bfef494fb3f62d29ffc821d10e;hb=c5ca22a71b2ecb83a2a28b46391dac443be315c2#l366 */
  umdns: {
    set_config: DeclareHandler<
      {
        interfaces: string[]
        keep?: boolean
      },
      null
    >

    query: DeclareHandler<
      {
        question?: string
        interface: string
        type?: number
      },
      null
    >

    fetch: DeclareHandler<
      {
        question?: string
        interface?: string
        type?: number
      },
      {
        // prettier-ignore
        records: Array<
          & {
            name: string
            type: string
            ttl: number
          }
          & (
            /** txt type */
            | { data: string[] }
            /** srv type */
            | {}
            | {
                priority: number
                weight: number
                port: number
                target: string
              }
            /** ptr/a/aaaa types */
            | { target?: string }
          )
        >
      }
    >

    browse: DeclareHandler<
      {
        service?: string
        array?: boolean
        /** `true` by default */
        address?: boolean
      },
      {
        // todo `cache_dump_records`
        // https://git.openwrt.org/?p=project/mdnsd.git;a=blob;f=ubus.c;h=031955455a9db4bfef494fb3f62d29ffc821d10e;hb=c5ca22a71b2ecb83a2a28b46391dac443be315c2#l187
        [name: string]: {
          [name: string]: {
            iface?: string
          } & TUnknownObject
        }
      }
    >

    announcements: DeclareHandler<
      null,
      {
        [service: string]: {
          [id: string]: {
            port: number
            txt: string[]
          }
        }
      }
    >

    update: DeclareHandler<null, null>

    hosts: DeclareHandler<
      { array?: boolean },
      {
        // todo `cache_dump_records`
        [record: string]: TUnknownObject
      }
    >

    reload: DeclareHandler<null, null>
  }
}

export interface IUbusNotificationsUmdns {
  /** https://git.openwrt.org/?p=project/mdnsd.git;a=blob;f=ubus.c;h=031955455a9db4bfef494fb3f62d29ffc821d10e;hb=c5ca22a71b2ecb83a2a28b46391dac443be315c2#l270 */
  umdns: {
    set_config: DeclareHandler<null, null>
  }
}

export interface IUbusProcdServiceDataUmdns {
  /** https://git.openwrt.org/?p=project/mdnsd.git;a=blob;f=service.c;h=9d3767b3f6b8d630326ea83a17269f8f813a0be5;hb=c5ca22a71b2ecb83a2a28b46391dac443be315c2#l370 */
  mdns: {
    [serviceName: string]:
      | { hostname: string }
      | {
          service: string
          port: number
          txt?: string[]
          instance?: string
        }
  }
}
