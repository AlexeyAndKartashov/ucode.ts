/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export function shellquote(s: string): string {
  return `'${replace(s, "'", "'\\''")}'`
}
