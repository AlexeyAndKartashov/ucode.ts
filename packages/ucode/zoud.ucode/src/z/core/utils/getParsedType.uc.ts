/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { isNaN, isSymbol } from 'loudash.ucode'

export function getParsedType(data: unknown): string {
  const t = type(data)
  switch (t) {
    case null:
      return 'null'

    case 'bool':
    case 'function':
    case 'array':
      return t

    case 'string':
      return isSymbol(data) ? 'symbol' : 'string'

    case 'int':
    case 'double':
      return isNaN(data) ? 'nan' : 'number'

    case 'object':
    default:
      die(`Unknown data type: ${t}`)
  }
}
