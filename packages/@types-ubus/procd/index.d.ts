/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `procd`
 *
 * https://git.openwrt.org/?p=project/procd.git;a=summary
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/procd/Makefile#L40
 *
 * https://openwrt.org/docs/guide-developer/procd-init-scripts
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference path="globals.d.ts" />

interface ISystemPackages {
  procd: never
}

/**
 * Augmentation ubus methods and notifications
 */

// container

type __IUbusContaner = import('./container').IUbusContaner
interface IUbus extends __IUbusContaner {}

// hotplug

type __IUbusHotplug = import('./hotplug').IUbusHotplug
interface IUbus extends __IUbusHotplug {}

type __IUbusNotificationsHotplug = import('./hotplug').IUbusNotificationsHotplug
interface IUbusNotifications extends __IUbusNotificationsHotplug {}

// service

type __IUbusService = import('./service').IUbusService
interface IUbus extends __IUbusService {}

type __IUbusNotificationsService = import('./service').IUbusNotificationsService
interface IUbusNotifications extends __IUbusNotificationsService {}

// system

type __IUbusSystem = import('./system').IUbusSystem
interface IUbus extends __IUbusSystem {}

type __IUbusNotificationsSystem = import('./system').IUbusNotificationsSystem
interface IUbusNotifications extends __IUbusNotificationsSystem {}
