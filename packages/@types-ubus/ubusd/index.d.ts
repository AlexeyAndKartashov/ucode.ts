/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `ubus`
 *
 * https://git.openwrt.org/?p=project/ubus.git;a=summary
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/ubus/Makefile#L84
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />

interface ISystemPackages {
  ubusd: never
}

interface IUbusEvents {
  /** https://git.openwrt.org/?p=project/ubus.git;a=blob;f=ubusd_acl.c;h=a5429cd7f31ee4780935d85a12f62348ddf46560;hb=HEAD#l573 */
  'ubus.acl.sequence': { sequence: number }

  /** https://git.openwrt.org/?p=project/ubus.git;a=blob;f=ubusd_event.c;h=30369690846424d5a7d6909a0a63b5dd4f414faa;hb=HEAD#l266 */
  'ubus.object.add': { id: number; path: string }

  /** https://git.openwrt.org/?p=project/ubus.git;a=blob;f=ubusd_event.c;h=30369690846424d5a7d6909a0a63b5dd4f414faa;hb=HEAD#l266 */
  'ubus.object.remove': { id: number; path: string }
}
