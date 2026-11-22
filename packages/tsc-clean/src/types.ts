/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

type TsConfigPath = string
type ArtifactPath = string

export type TsConfigArtifacts = Record<TsConfigPath, ArtifactPath[]>

export interface TscCleanError extends Error {
  entry: string
}

export interface TscCleanEntryResult {
  entry: string
  error: TscCleanError | null
}

export interface TscCleanOpts {
  concurrency?: number
}
