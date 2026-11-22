/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `udebugd`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/libs/udebug/Makefile#L67
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />

interface ISystemPackages {
  udebugd: never
}

type __IUbusMethodsUdebug = import('./udebug').IUbusMethodsUdebug
interface IUbusMethods extends __IUbusMethodsUdebug {}

type __IUbusNotificationsUdebug = import('./udebug').IUbusNotificationsUdebug
interface IUbusNotifications extends __IUbusNotificationsUdebug {}
