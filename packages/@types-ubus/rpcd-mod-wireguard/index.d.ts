/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `rpcd-mod-wireguard`
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/utils/rpcd-mod-wireguard/Makefile#L3
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ubus/rpcd" />

interface ISystemPackages {
  'rpcd-mod-wireguard': never
}

type __IUbusWireguard = import('./wireguard').IUbusWireguard
interface IUbus extends __IUbusWireguard {}
