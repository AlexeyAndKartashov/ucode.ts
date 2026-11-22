/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `luci-base`
 *
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/Makefile;h=7f5d1809fbc4df656da11644c1d57bda8a2068cd;hb=HEAD#l9
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />

interface ISystemPackages {
  'luci-base': never
}

type __IUbusMethodsLuci = import('./luci').IUbusMethodsLuci
interface IUbusMethods extends __IUbusMethodsLuci {}
