/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand } from '@ucode-ts/types'

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

const B64_LOOKUP = (() => {
  const map: Record<string, number> = {}
  for (let i = 0; i < 64; i++) {
    map[substr(B64_CHARS, i, 1)] = i
  }
  return map
})()

export type Base64 = Brand<string, 'Base64'>

export function btoa(data: string): Base64 {
  const str = '' + data
  const len = length(str)
  const out: string[] = []

  for (let i = 0; i < len; i += 3) {
    const c1 = ord(str, i)!
    const c2 = i + 1 < len ? ord(str, i + 1)! : 0
    const c3 = i + 2 < len ? ord(str, i + 2)! : 0

    const triple = (c1 << 16) | (c2 << 8) | c3

    push(
      out,
      substr(B64_CHARS, (triple >> 18) & 0x3f, 1),
      substr(B64_CHARS, (triple >> 12) & 0x3f, 1),
      i + 1 < len ? substr(B64_CHARS, (triple >> 6) & 0x3f, 1) : '=',
      i + 2 < len ? substr(B64_CHARS, triple & 0x3f, 1) : '=',
    )
  }

  return join('', out) as Base64
}

export function atob(data: string): string {
  let str = replace('' + data, /[ \t\n\f\r]/g, '')
  let len = length(str)

  if (index(str, '=') != -1) {
    if (len % 4 != 0 || !match(str, /^[^=]+={1,2}$/)) {
      die('InvalidCharacterError: The string to be decoded is not correctly encoded.')
    }
    str = replace(str, /=+$/, '')
    len = length(str)
  } else if (len % 4 == 1) {
    die('InvalidCharacterError: The string to be decoded is not correctly encoded.')
  }

  const out: string[] = []
  let buffer = 0
  let bits = 0

  for (let i = 0; i < len; i++) {
    const ch = substr(str, i, 1)
    const val = B64_LOOKUP[ch]

    if (val == null) {
      die('InvalidCharacterError: The string to be decoded is not correctly encoded.')
    }

    buffer = (buffer << 6) | val
    bits += 6

    if (bits >= 8) {
      bits -= 8
      push(out, chr((buffer >> bits) & 0xff))
    }
  }

  return join('', out)
}
