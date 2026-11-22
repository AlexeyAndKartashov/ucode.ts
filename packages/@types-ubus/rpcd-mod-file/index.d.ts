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

interface ISystemPackages {
  'rpcd-mod-file': never
}

type __IUbusMethodsFile = import('./file').IUbusMethodsFile
interface IUbusMethods extends __IUbusMethodsFile {}
