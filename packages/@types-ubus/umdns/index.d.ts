/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `umdns`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/network/services/umdns/Makefile#L10
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ubus/procd" />

interface ISystemPackages {
  umdns: never
}

type __IUbusMethodsUmdns = import('./umdns').IUbusMethodsUmdns
interface IUbusMethods extends __IUbusMethodsUmdns {}

type __IUbusNotificationsUmdns = import('./umdns').IUbusNotificationsUmdns
interface IUbusNotifications extends __IUbusNotificationsUmdns {}

type __IUbusProcdServiceDataUmdns = import('./umdns').IUbusProcdServiceDataUmdns
interface IUbusProcdServiceData extends __IUbusProcdServiceDataUmdns {}
