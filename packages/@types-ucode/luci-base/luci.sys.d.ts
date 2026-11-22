/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/ucode/sys.uc;h=35b5fcdebfaf1210be16ab1552752cb249346899;hb=HEAD
 */

declare module 'luci.sys' {
  import type { Maybe } from '@ucode-ts/types'
  import type { TProcessListItem, TConntrackListItem } from '@types-ubus/luci-base/luci'

  export function process_list(): TProcessListItem[]

  export function conntrack_list(cb: (item: TConntrackListItem) => void): true
  export function conntrack_list(): TConntrackListItem[]

  export function init_list(): string[]

  export function init_index(serviceName: string): Maybe<[number, number]>

  export function init_enabled(serviceName: string): boolean

  export function init_action(serviceName: string, action: string): false | number
}
