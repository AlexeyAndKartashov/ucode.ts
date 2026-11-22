/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `rpcd`
 *
 * https://git.openwrt.org/?p=project/rpcd.git;a=summary
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/rpcd/Makefile#L103
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ubus/procd" />

interface ISystemPackages {
  rpcd: never
}

type __IUbusMethodsRc = import('./rc').IUbusMethodsRc
interface IUbusMethods extends __IUbusMethodsRc {}

type __IUbusMethodsSession = import('./session').IUbusMethodsSession
interface IUbusMethods extends __IUbusMethodsSession {}

type __IUbusMethodsUci = import('./uci').IUbusMethodsUci
interface IUbusMethods extends __IUbusMethodsUci {}

type __IUbusProcdServiceEventsUci = import('./uci').IUbusProcdServiceEventsUci
interface IUbusProcdServiceEvents extends __IUbusProcdServiceEventsUci {}
