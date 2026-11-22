/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { regexes } from '../../regexes/index.uc.ts'
import { stringFormat } from '../stringFormat.ts'

export function datetime(opts?: { precision?: number | null; offset?: boolean; local?: boolean } | null | undefined) {
  return stringFormat('datetime', regexes.datetime(opts))
}

export function time(
  opts?:
    | {
        precision?: number | null
        // local?: boolean;
      }
    | null
    | undefined,
) {
  return stringFormat('time', regexes.time(opts))
}

export function date() {
  return stringFormat('date', regexes.date)
}

export function duration(opts?: { pattern?: RegExp | null | undefined } | null | undefined) {
  return stringFormat('duration', opts?.pattern ?? regexes.duration)
}
