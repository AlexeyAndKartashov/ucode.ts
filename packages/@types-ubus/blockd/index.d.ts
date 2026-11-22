/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `procd`
 *
 * https://git.openwrt.org/?p=project/fstools.git;a=summary
 * https://github.com/openwrt/openwrt/blob/master/package/system/fstools/Makefile#L126
 *
 * https://openwrt.org/docs/guide-user/storage/fstab
 */
/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />

interface ISystemPackages {
  blockd: never
}

type __IUbusMethodsBlock = import('./block').IUbusMethodsBlock
interface IUbusMethods extends __IUbusMethodsBlock {}

type __IUbusNotificationsBlock = import('./block').IUbusNotificationsBlock
interface IUbusNotifications extends __IUbusNotificationsBlock {}
