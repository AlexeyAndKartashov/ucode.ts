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

type __IUbusNetwork = import('./network').IUbusNetwork
interface IUbus extends __IUbusNetwork {}

type __IUbusNetworkDevice = import('./network.device').IUbusNetworkDevice
interface IUbus extends __IUbusNetworkDevice {}
type __IUbusNotificationsNetworkDevice = import('./network.device').IUbusNotificationsNetworkDevice
interface IUbusNotifications extends __IUbusNotificationsNetworkDevice {}

type __IUbusNetworkInterface = import('./network.interface').IUbusNetworkInterface
interface IUbus extends __IUbusNetworkInterface {}
type __IUbusNotificationsNetworkInterface = import('./network.interface').IUbusNotificationsNetworkInterface
interface IUbusNotifications extends __IUbusNotificationsNetworkInterface {}
type __IUbusEventsNetworkInterface = import('./network.interface').IUbusEventsNetworkInterface
interface IUbusEvents extends __IUbusEventsNetworkInterface {}

type __IUbusNetworkWireless = import('./network.wireless').IUbusNetworkWireless
interface IUbus extends __IUbusNetworkWireless {}
