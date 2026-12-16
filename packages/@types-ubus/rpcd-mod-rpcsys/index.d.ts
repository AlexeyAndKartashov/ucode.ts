/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `rpcd-mod-rpcsys`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/rpcd/Makefile#L103
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ubus/rpcd" />

interface ISystemPackages {
  'rpcd-mod-rpcsys': never
}

type __IUbusRpcSys = import('./rpc-sys').IUbusRpcSys
interface IUbus extends __IUbusRpcSys {}
