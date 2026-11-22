/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TUnknownObject } from '@aak-core/types'
import type { DeclareHandler } from '@types-ubus/ubus/types'

export interface IUbusMethodsUdebug {
  /** https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l214 */
  udebug: {
    list: DeclareHandler<
      {
        /**
         * each string in array will be matches by [`fnmatch`](https://man.archlinux.org/man/fnmatch.3.en)
         * with []`flags: 0` ](https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l39)
         */
        proc_name?: string[]
        /**
         * each string in array will be matches by [`fnmatch`](https://man.archlinux.org/man/fnmatch.3.en)
         * with []`flags: 0` ](https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l39)
         */
        ring_name?: string[]
        pid?: number[]
        uid?: number[]
      },
      {
        results: TUdebugRingData[]
      }
    >

    set_config: DeclareHandler<
      {
        override?: boolean
        service: TUdebugConfig
      },
      null
    >

    get_config: DeclareHandler<
      {
        override?: boolean
      },
      {
        service?: TUdebugConfig
      }
    >
  }
}

export interface IUbusNotificationsUdebug {
  udebug: {
    /** https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l93 */
    add: DeclareHandler<TUdebugRingData, null>
    /** https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l93 */
    remove: DeclareHandler<TUdebugRingData, null>
    /** https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l181 */
    config: DeclareHandler<TUdebugConfig, null>
  }
}

export type TUdebugRingData = {
  id: number
  proc_name: string
  ring_name: string
  pid: number
  uid: number
  ring_size: number
  data_size: number
  flags?: unknown
}

export type TUdebugConfig = TUnknownObject
