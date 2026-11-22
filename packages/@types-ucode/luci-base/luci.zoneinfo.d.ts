/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/ucode/zoneinfo.uc;h=1fd8c6e042685dfc3e4506494a2690f9b75430d9;hb=HEAD
 */

declare module 'luci.zoneinfo' {
  const zoneInfo: Record<string, string>
  export default zoneInfo
}
