/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

// iso 7064 mod 97-10 checksum without BigInt
function isIso7064Mod97(iban: string): boolean {
  let remainder = 0
  const len = length(iban)
  for (let i = 4; i < len; i++) {
    const code = ord(iban, i)!
    remainder = (code >= 65 ? remainder * 100 + (code - 55) : remainder * 10 + (code - 48)) % 97
  }
  for (let i = 0; i < 4; i++) {
    const code = ord(iban, i)!
    remainder = (code >= 65 ? remainder * 100 + (code - 55) : remainder * 10 + (code - 48)) % 97
  }
  return remainder === 1
}

export function isValidIBAN(input: string): boolean {
  if (!match(input, regexes.iban)) return false
  return isIso7064Mod97(input)
}

/* @__NO_SIDE_EFFECTS__ */
export function iban() {
  return stringFormat('iban', isValidIBAN)
}
