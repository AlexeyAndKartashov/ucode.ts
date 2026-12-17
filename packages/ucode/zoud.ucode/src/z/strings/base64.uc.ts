/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type Base64, atob, ceil, padEnd } from 'loudash.ucode'
import { stringFormat } from './stringFormat.ts'

const spacesRe = /\s/
function isValidBase64(data: string): data is Base64 {
  if (data === '') return true
  // atob ignores whitespace, so reject it up front.
  if (match(data, spacesRe)) return false
  if (length(data) % 4 !== 0) return false
  try {
    atob(data)
    return true
  } catch {
    return false
  }
}

/* @__NO_SIDE_EFFECTS__ */
export function base64() {
  return stringFormat('base64', isValidBase64)
}

// lax on purpose: the quantified regexes.base64url overflows the regex stack on multi-MB input; isValidBase64 enforces length on the padded string
const base64urlCharsetRe = /^[A-Za-z0-9_-]*$/
const dashesRe = /[-_]/g

function isValidBase64URL(data: string): boolean {
  if (!match(data, base64urlCharsetRe)) return false
  const base64 = replace(data, dashesRe, (c) => (c === '-' ? '+' : '/'))
  const padded = padEnd(base64, ceil(length(base64) / 4) * 4, '=')
  return isValidBase64(padded)
}

/* @__NO_SIDE_EFFECTS__ */
export function base64url() {
  return stringFormat('base64url', isValidBase64URL)
}
