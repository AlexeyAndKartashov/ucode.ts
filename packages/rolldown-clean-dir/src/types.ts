/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export interface RolldownCleanDirCleanOpts {
  concurrency?: number
}

export interface RolldownCleanDirError extends Error {
  entry: string
}

export interface RolldownCleanDirEntryResult {
  entry: string
  error: RolldownCleanDirError | null
}
