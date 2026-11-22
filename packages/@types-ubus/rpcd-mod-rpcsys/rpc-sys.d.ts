/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-owrt/owrt" />
import type { DeclareHandler } from '@types-ubus/ubus/types'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=sys.c;h=fd7ad3be9f7dc4b5b966ca0a673cc1a4e82c8202;hb=HEAD
 */

export interface IUbusMethodsRpcSys {
  'rpc-sys': {
    packagelist: DeclareHandler<
      {
        all?: boolean
      },
      {
        packages: Record<ISystem['packages'], string>
      }
    >

    password_set: DeclareHandler<
      {
        user: string
        password: string
      },
      null
    >

    upgrade_test: DeclareHandler<
      null,
      {
        code: string
        stdout?: string
        stderr?: string
      }
    >

    upgrade_start: DeclareHandler<
      {
        keep?: boolean
      },
      null
    >

    upgrade_clean: DeclareHandler<null, null>

    factory: DeclareHandler<null, null>

    reboot: DeclareHandler<null, null>
  }
}
