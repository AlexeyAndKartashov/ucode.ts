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

type __IUbusMethodsContaner = import('./container').IUbusMethodsContaner
interface IUbusMethods extends __IUbusMethodsContaner {}

// hotplug

type __IUbusMethodsHotplug = import('./hotplug').IUbusMethodsHotplug
interface IUbusMethods extends __IUbusMethodsHotplug {}

type __IUbusNotificationsHotplug = import('./hotplug').IUbusNotificationsHotplug
interface IUbusNotifications extends __IUbusNotificationsHotplug {}

// service

type __IUbusMethodsService = import('./service').IUbusMethodsService
interface IUbusMethods extends __IUbusMethodsService {}

type __IUbusNotificationsService = import('./service').IUbusNotificationsService
interface IUbusNotifications extends __IUbusNotificationsService {}

// system

type __IUbusMethodsSystem = import('./system').IUbusMethodsSystem
interface IUbusMethods extends __IUbusMethodsSystem {}

type __IUbusNotificationsSystem = import('./system').IUbusNotificationsSystem
interface IUbusNotifications extends __IUbusNotificationsSystem {}
