/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { basename, readlink } from 'fs'

const RC_PREFIX_RE = /^[SK][0-9][0-9]/

export function resolveServiceName(): string {
  const initscript = basename(global.SCRIPT_NAME)
  const basescript = readlink(initscript)

  // prettier-ignore
  const serviceName = replace(
    basename(basescript || initscript),
    RC_PREFIX_RE,
    '',
  )

  return serviceName
}
