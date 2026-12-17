/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { regexes } from '../../regexes/index.uc.ts'
import { stringFormat } from '../stringFormat.ts'

/* @__NO_SIDE_EFFECTS__ */
export function datetime(opts?: { precision?: number | null; offset?: boolean; local?: boolean } | null | undefined) {
  return stringFormat('datetime', regexes.datetime(opts))
}

/* @__NO_SIDE_EFFECTS__ */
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

/* @__NO_SIDE_EFFECTS__ */
export function date() {
  return stringFormat('date', regexes.date)
}

/* @__NO_SIDE_EFFECTS__ */
export function duration(opts?: { pattern?: RegExp | null | undefined } | null | undefined) {
  return stringFormat('duration', opts?.pattern ?? regexes.duration)
}
