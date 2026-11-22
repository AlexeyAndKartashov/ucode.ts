/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export const AMBIENT_UCODE_MODULES: ReadonlyArray<string> = [
  'lucihttp',
  'luci.core',
  // 'luci.dispatcher',
  'luci.http',
  'luci.runtime',
  'luci.sys',
  'luci.version',
  'luci.zoneinfo',
  'pbf',
  'debug',
  'digest',
  'fs',
  'html',
  'io',
  'log',
  'lua',
  'math',
  'nl80211',
  'pkgen',
  'resolv',
  'rtnl',
  'socket',
  'struct',
  'ubus',
  'uci',
  'uclient',
  'udebug',
  'uline',
  'uloop',
  'zlib',
]

export const AMBIENT_UCODE_MODULES_RE: RegExp = new RegExp(`^(?:${AMBIENT_UCODE_MODULES.join('|')})$`)
