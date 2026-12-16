/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `rpcd-mod-rrdns`
 *
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=libs/rpcd-mod-rrdns/Makefile;h=37f0e04466a8a8da35033f701afd5bde9e782c49;hb=HEAD#l9
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ubus/rpcd" />

interface ISystemPackages {
  'rpcd-mod-rrdns': never
}

type __IUbusNetworkRrdns = import('./network.rrdns').IUbusNetworkRrdns
interface IUbus extends __IUbusNetworkRrdns {}
