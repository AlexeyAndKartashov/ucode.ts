/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { formatDuration } from './formatDuration.ts'

export function durationStart(): () => string {
  const start = performance.now()

  return () => formatDuration(performance.now() - start)
}
