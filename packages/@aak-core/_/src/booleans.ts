/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { LiteralUnion, Maybe } from '@aak-core/types'

type BoolYes = 'y' | 'Yes' | 'On' | 'true' | 'True' | 'Enabled'
type BoolNo = 'n' | 'No' | 'Off' | 'false' | 'False' | 'Disabled'
type BoolYesNo = BoolYes | BoolNo | Lowercase<BoolYes | BoolNo> | Uppercase<BoolYes | BoolNo>

export function parseBoolean(arg: Maybe<undefined | boolean | number | LiteralUnion<BoolYesNo>>): boolean {
  if (typeof arg === 'string') {
    const str = arg.trim().toLowerCase()
    switch (str) {
      case 'y':
      case 'yes':
      case 'on':
      case 'true':
      case 'enabled':
        return true
      case 'n':
      case 'no':
      case 'off':
      case 'false':
      case 'disabled':
        return false
      default:
        return !!parseInt(str)
    }
  }

  return !!arg
}
