/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Prettify, TUnknownObject } from '@aak-core/types'
import type { DeclareHandlerWithAuth } from '@types-ubus/ubus/types'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=file.c;h=f14b274f0adb3cc60f81ccf2fc169e3f40d749fc;hb=HEAD#l1036
 */
export interface IUbusMethodsFile {
  file: {
    read: DeclareHandlerWithAuth<
      {
        path: string
        base64?: boolean
      },
      {
        data: string
      }
    >

    write: DeclareHandlerWithAuth<
      {
        path: string
        data: string
        append?: boolean
        mode?: number
        base64?: boolean
      },
      null
    >

    list: DeclareHandlerWithAuth<
      {
        path: string
      },
      {
        entries: TStatResponse<{ name: string }>[]
      }
    >

    lstat: DeclareHandlerWithAuth<
      {
        path: string
      },
      TStatResponse<{ path: string }>
    >

    stat: DeclareHandlerWithAuth<
      {
        path: string
      },
      TStatResponse<{ path: string }>
    >

    md5: DeclareHandlerWithAuth<
      {
        path: string
      },
      { md5: string }
    >

    remove: DeclareHandlerWithAuth<
      {
        path: string
      },
      null
    >

    exec: DeclareHandlerWithAuth<
      {
        command: string
        params?: string[]
        env?: Record<string, string>
      },
      null
    >
  }
}

export interface IFileStat {
  type: string
  size: number
  mode: number
  atime: number
  mtime: number
  ctime: number
  inode: number
  uid: number
  gid: number
}

export type TStatResponse<T extends TUnknownObject = {}> = Prettify<T & IFileStat>
