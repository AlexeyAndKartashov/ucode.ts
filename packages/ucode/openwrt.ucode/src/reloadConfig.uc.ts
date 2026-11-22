/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { exec } from 'system.ucode'

// https://github.com/openwrt/rpcd/blob/5b078674a5929a5c90043c66721d45e1d8eae73d/uci.c#L1719
export function reloadConfig(): boolean {
  const { code } = exec(['/sbin/reload_config'])
  return code === 0
}
