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

type __IUbusRc = import('./rc').IUbusRc
interface IUbus extends __IUbusRc {}

type __IUbusSession = import('./session').IUbusSession
interface IUbus extends __IUbusSession {}

type __IUbusUci = import('./uci').IUbusUci
interface IUbus extends __IUbusUci {}

type __IUbusProcdServiceEventsUci = import('./uci').IUbusProcdServiceEventsUci
interface IUbusProcdServiceEvents extends __IUbusProcdServiceEventsUci {}
