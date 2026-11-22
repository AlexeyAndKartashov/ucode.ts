/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { floor, toFixed } from 'loudash.ucode'

export function formatDuration(ms: number): string {
  // if (ms < 1000) {
  //   return `${ms}ms`
  // }

  const seconds = ms / 1000

  if (seconds < 60) {
    return `${toFixed(seconds, 3)}s`
  }

  const minutes = floor(seconds / 60)
  const remainingSeconds = toFixed(seconds % 60, 3)

  if (minutes < 60) {
    return `${minutes}m ${remainingSeconds}s`
  }

  const hours = floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return `${hours}h ${remainingMinutes}m ${remainingSeconds}s`
}
