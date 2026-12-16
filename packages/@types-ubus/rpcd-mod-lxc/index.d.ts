/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `rpcd-mod-lxc`
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/utils/rpcd-mod-lxc/Makefile#L10
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ubus/rpcd" />

interface ISystemPackages {
  'rpcd-mod-lxc': never
}

type __IUbusLxc = import('./lxc').IUbusLxc
interface IUbus extends __IUbusLxc {}
