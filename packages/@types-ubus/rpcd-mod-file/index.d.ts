/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `rpcd-mod-file`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/rpcd/Makefile#L104
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ubus/rpcd" />

interface ISystemPackages {
  'rpcd-mod-file': never
}

type __IUbusFile = import('./file').IUbusFile
interface IUbus extends __IUbusFile {}
