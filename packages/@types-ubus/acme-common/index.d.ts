/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/**
 * `acme-common`
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/net/acme-common/Makefile#L10
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/procd" />

interface ISystemPackages {
  'acme-common': never
}

interface IUbusProcdServiceEvents {
  /** https://github.com/openwrt/packages/blob/openwrt-24.10/net/acme-common/files/acme-notify.sh#L12 */
  'acme.renew': {}

  /** https://github.com/openwrt/packages/blob/openwrt-24.10/net/acme-common/files/acme-notify.sh#L15 */
  'acme.issue': {}
}
