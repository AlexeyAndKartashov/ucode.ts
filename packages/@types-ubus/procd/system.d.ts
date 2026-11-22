/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-owrt/owrt" />
import type { TSignalCode } from '@types-owrt/owrt/types'
import type { DeclareHandler } from '@types-ubus/ubus/types'

export interface IUbusMethodsSystem {
  /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=system.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l855 */
  system: {
    board: DeclareHandler<
      null,
      {
        kernel?: string
        hostname?: string
        system?: string
        model?: string
        board_name?: string
        rootfs_type?: string
        release?: {
          distribution?: string
          version?: string
          revision?: string
          codename?: string
          target?: string
          description?: string
          builddate?: string
          firmware_url?: string
        }
      }
    >

    info: DeclareHandler<
      null,
      {
        localtime: number

        // linux only:
        uptime: number
        load: [number, number, number]
        memory: {
          /** uint64 */
          total: number
          /** uint64 */
          free: number
          /** uint64 */
          shared: number
          /** uint64 */
          buffered: number
          /** uint64 */
          available: number
          /** uint64 */
          cached: number
        }
        swap: {
          /** uint64 */
          total: number
          /** uint64 */
          free: number
        }
      } & {
        [fsName: string]: {
          /** uint64 */
          total: number
          /** uint64 */
          free: number
          /** uint64 */
          used: number
          /** uint64 */
          avail: number
        }
      }
    >

    reboot: DeclareHandler<null, null>

    watchdog: DeclareHandler<
      {
        frequency?: number
        timeout?: number
        magicclose?: boolean
        stop?: boolean
      },
      {
        status: 'offline' | 'stopped' | 'running'
        timeout: number
        frequency: number
        magicclose: boolean
      }
    >

    signal: DeclareHandler<
      {
        pid: number
        signum: TSignalCode
      },
      null
    >

    validate_firmware_image: DeclareHandler<
      {
        path: string
      },
      null
    >

    sysupgrade: DeclareHandler<
      {
        path?: string
        force: boolean
        /** Value for `UPGRADE_BACKUP` env */
        backup?: string
        prefix: string
        command: string
        /** Values for `UPGRADE_OPT_<option>` envs */
        options: Record<string, number | boolean>
      },
      {
        error: {
          message: string
        }
      }
    >
  }
}

export interface IUbusNotificationsSystem {
  /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=system.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l873 */
  system: {}
}
