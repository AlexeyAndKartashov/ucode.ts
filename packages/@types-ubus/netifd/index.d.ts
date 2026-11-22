/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `netifd`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/network/config/netifd/Makefile#L3
 *
 * https://openwrt.org/docs/guide-user/network/ucicheatsheet
 * https://openwrt.org/docs/guide-user/network/network_configuration
 * https://openwrt.org/docs/guide-user/network/network_interface_alias
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />

interface ISystemPackages {
  netifd: never
}

type __IUbusMethodsNetwork = import('./network').IUbusMethodsNetwork
interface IUbusMethods extends __IUbusMethodsNetwork {}

type __IUbusMethodsNetworkDevice = import('./network.device').IUbusMethodsNetworkDevice
interface IUbusMethods extends __IUbusMethodsNetworkDevice {}
type __IUbusNotificationsNetworkDevice = import('./network.device').IUbusNotificationsNetworkDevice
interface IUbusNotifications extends __IUbusNotificationsNetworkDevice {}

type __IUbusMethodsNetworkInterface = import('./network.interface').IUbusMethodsNetworkInterface
interface IUbusMethods extends __IUbusMethodsNetworkInterface {}
type __IUbusNotificationsNetworkInterface = import('./network.interface').IUbusNotificationsNetworkInterface
interface IUbusNotifications extends __IUbusNotificationsNetworkInterface {}
type __IUbusEventsNetworkInterface = import('./network.interface').IUbusEventsNetworkInterface
interface IUbusEvents extends __IUbusEventsNetworkInterface {}

type __IUbusMethodsNetworkWireless = import('./network.wireless').IUbusMethodsNetworkWireless
interface IUbusMethods extends __IUbusMethodsNetworkWireless {}
