/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export function __dirname(meta: ImportMeta): string {
  return meta.dirname ?? dirname(fileURLToPath(meta.url))
}
