/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { DeclareHandler } from '@types-ubus/ubus/types'
import type { IUbusMethodsService } from './service'

/**
 * https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l1158
 *
 * todo: what about jail?
 * https://git.openwrt.org/?p=project/procd.git;a=blob;f=jail/jail.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l2568
 */

export interface IUbusMethodsContaner {
  container: {
    // // from jail
    // start: UbusMethod<null, unknown>
    // state: UbusMethod<null, unknown>
    // kill: UbusMethod<unknown, unknown>

    set: IUbusMethodsService['service']['set']

    add: IUbusMethodsService['service']['add']

    list: IUbusMethodsService['service']['list']

    delete: IUbusMethodsService['service']['delete']

    /** start or stop container */
    state: IUbusMethodsService['service']['state']

    get_features: DeclareHandler<
      null,
      {
        machine: string
        seccomp: boolean
        cgroup: string[]
        namespaces: Array<'cgroup' | 'ipc' | 'mnt' | 'net' | 'pid' | 'time' | 'user' | 'uts'>
      }
    >

    console_set: TUbusMethodContainerConsole

    console_attach: TUbusMethodContainerConsole
  }
}

export type TUbusMethodContainerConsole = DeclareHandler<
  {
    name: string
    instance?: string
  },
  null
>
