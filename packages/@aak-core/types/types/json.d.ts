/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export type Json<RO extends boolean = false> =
  | null
  | string
  | number
  | boolean
  | (RO extends true ? Readonly<{ [k: string | number]: Json }> : { [k: string | number]: Json })
  | (RO extends true ? readonly Json[] : Json[])
