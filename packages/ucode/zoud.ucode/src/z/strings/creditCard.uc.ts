/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

const CC_SANITIZE = /[- ]/g

/** Luhn checksum on a digit-only string. Adapted from valibot (MIT). */
function isLuhnAlgo(digits: string): boolean {
  let len = length(digits)
  let bit = 1
  let sum = 0
  while (len) {
    const value = ord(digits, --len)! - 48
    bit ^= 1
    sum += bit ? [0, 2, 4, 6, 8, 1, 3, 5, 7, 9][value]! : value
  }
  return sum % 10 === 0
}

function isValidCreditCard(input: string): boolean {
  if (!match(input, regexes.creditCard)) return false
  return isLuhnAlgo(replace(input, CC_SANITIZE, ''))
}

/* @__NO_SIDE_EFFECTS__ */
export function creditCard() {
  return stringFormat('credit_card', isValidCreditCard)
}
