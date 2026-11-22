/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

const maybeNumericRE = /^[+-]?[\d.,]+$/

const DOT = '.'
const COMMA = ','

export function str2num(str: string): number | null {
  const maybeNum = str.replaceAll(' ', '')
  if (!maybeNum || !maybeNumericRE.test(maybeNum)) return null

  let num

  const hasDot = maybeNum.includes(DOT)
  const hasComma = maybeNum.includes(COMMA)

  if (!hasDot && !hasComma) {
    num = Number(maybeNum)
  } else if (hasDot && !hasComma) {
    num = Number(maybeNum)
  } else if (!hasDot && hasComma) {
    // prettier-ignore
    num = maybeNum.indexOf(COMMA) === maybeNum.lastIndexOf(COMMA)
      // "1,234" -> 1.234
      ? Number(maybeNum.replace(COMMA, DOT))
      // "123,456,789" -> 123456789
      : Number(maybeNum.replaceAll(COMMA, ''))
  } else {
    // prettier-ignore
    num = maybeNum.lastIndexOf(COMMA) > maybeNum.lastIndexOf(DOT)
      // "123.456.789,012" -> 123456789.012
      // "123.456,789,012" -> "123456.789.012" -> NaN
      // "123,456.789,012" -> "123.456789.012" -> NaN
      ? Number(maybeNum.replaceAll(DOT, '').replaceAll(COMMA, DOT))
      // "123,456,789.012" -> 123456789.012
      // "123,456.789.012" -> "123456.789.012" -> NaN
      // "123.456,789.012" -> "123.456789.012" -> NaN
      : Number(maybeNum.replaceAll(COMMA, ''))
  }

  return num
}
