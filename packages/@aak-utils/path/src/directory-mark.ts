/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import path from 'node:path'

export function isMarkedAsDirectory(entry: string, sep?: typeof path.sep): boolean {
  if (sep) return entry.endsWith(sep)

  return entry.endsWith(path.win32.sep) || entry.endsWith(path.posix.sep)
}

export function markAsDirectory(entry: string, sep?: typeof path.sep): string {
  // prettier-ignore
  return isMarkedAsDirectory(entry, sep)
    ? entry
    : `${entry}${path.posix.sep}`
}

export function removeDirectoryMark(entry: string, sep?: typeof path.sep): string {
  // prettier-ignore
  return isMarkedAsDirectory(entry, sep)
    ? entry.slice(0, -1)
    : entry
}
