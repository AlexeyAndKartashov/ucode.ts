/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `firewall4`
 *
 * https://git.openwrt.org/?p=project/firewall4.git;a=summary
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/network/config/firewall4/Makefile#L7
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />

interface ISystemPackages {
  firewall4: never
}

interface IUbusProcdServiceData {
  /**
   * https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l687
   *
   * Supported config types:
   * - [ipset](https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l762)
   * - [rule](https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l779)
   * - [redirect](https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l794)
   * - [nat](https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l802)
   */
  firewall: import('@aak-core/types').MaybeArray<import('@aak-core/types').TUnknownObject>
}
