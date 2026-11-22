/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/**
 * https://github.com/openwrt/packages/blob/openwrt-24.10/utils/rpcd-mod-lxc/files/lxc.c#L541
 */
import type { DeclareHandler } from '@types-ubus/ubus/types'

export interface IUbusMethodsLxc {
  lxc: {
    start: DeclareHandler<TUbusLxcBaseArgs, null>

    reboot: DeclareHandler<TUbusLxcBaseArgs, null>

    shutdown: DeclareHandler<
      TUbusLxcBaseArgs & {
        timeout?: number
      },
      null
    >

    stop: DeclareHandler<TUbusLxcBaseArgs, null>

    freeze: DeclareHandler<TUbusLxcBaseArgs, null>

    unfreeze: DeclareHandler<TUbusLxcBaseArgs, null>

    info: DeclareHandler<
      TUbusLxcBaseArgs,
      {
        name: string
        state: string
        pid?: number
        ips: string[] | Array<{ ip: string }> // todo: only one of union, check in runtime
      }
    >

    rename: DeclareHandler<TUbusLxcBaseArgs & { newname: string }, null>

    create: DeclareHandler<TUbusLxcBaseArgs & { template?: string; flags?: number; args?: string[] }, null>

    destroy: DeclareHandler<TUbusLxcBaseArgs, null>

    list: DeclareHandler<null, { [name: string]: string }>
  }
}

export type TUbusLxcBaseArgs = {
  name: string
  config?: string
}
