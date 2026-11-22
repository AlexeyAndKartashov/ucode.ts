/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import sdbm from 'sdbm'

export function createHash(source: string): string {
  return String(sdbm(source))
}
