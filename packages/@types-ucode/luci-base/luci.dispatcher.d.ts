/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />
/// <reference path="luci.http.d.ts" />

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/ucode/dispatcher.uc;h=09e53b885a0f72483b0ceb330069a6022bce2f35;hb=HEAD
 */

declare module 'luci.dispatcher' {
  import type { TLuciHttp } from 'luci.http'

  const dispatcher: (http: TLuciHttp, path: string[]) => void

  export default dispatcher
}
