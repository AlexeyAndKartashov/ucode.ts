/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { DeclareHandler } from '@types-ubus/ubus/types'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=rc.c;h=3d192f17a587115b81eeb3b5604d4322cdb5ead7;hb=HEAD
 */

export interface IUbusMethodsRc {
  rc: {
    list: DeclareHandler<
      {
        name?: string
        skip_running_check?: boolean
      },
      {
        [serviceName: string]: {
          start?: number
          stop?: number
          enabled: boolean
          runnning?: boolean
        }
      }
    >

    init: DeclareHandler<
      {
        name: string
        action: 'disable' | 'enable' | 'stop' | 'start' | 'restart' | 'reload'
      },
      null
    >
  }
}
