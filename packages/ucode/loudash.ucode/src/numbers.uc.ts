/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand } from '../types'
import { isArray, isNonNullable, isNullable, isString, toString } from './loudash.uc.ts'

export function isInteger(arg: unknown): arg is Int {
  return type(arg) === 'int'
}

export function isDouble(arg: unknown): arg is Double {
  return type(arg) === 'double'
}

export function isFloatInt(arg: unknown): arg is Double {
  // js2uc-ignore
  return type(arg) === 'double' && (arg as number) % 1 === 0.0
}

export function isNaN(arg: unknown): arg is NaN {
  // js2uc-ignore
  return /* type(arg) === 'double' && */ arg !== arg
}

export function isNumber(arg: unknown): arg is number {
  return isInteger(arg) || isDouble(arg)
}

export function isInfinite(arg: unknown): arg is Double {
  // js2uc-ignore
  return arg === Infinity || arg === -Infinity
}

export function isFinite(arg: number): boolean {
  // js2uc-ignore
  return !isInfinite(arg) && !isNaN(arg)
}

export const INT32_MIN = (-0x7fffffff - 1) as Int32
export const INT32_MAX = 0x7fffffff as Int32
export const UINT32_MAX = 0xffffffff as UInt32
/* eslint-disable no-loss-of-precision -- js2uc preserves the raw literals for ucode's 64-bit integers. */
export const UINT64_MAX = 0xffffffffffffffff as UInt64
export const INT64_MIN = (-0x7fffffffffffffff - 1) as Int64
export const INT64_MAX = 0x7fffffffffffffff as Int64
/* eslint-enable no-loss-of-precision */

export function isInt32(arg: unknown): arg is Int32 {
  return isInteger(arg) && arg >= INT32_MIN && arg <= INT32_MAX
}

export function isUInt32(arg: unknown): arg is UInt32 {
  return isInteger(arg) && arg >= 0 && arg <= UINT32_MAX
}

export function isUInt64(arg: unknown): arg is UInt64 {
  return isInteger(arg) && arg >= 0
}

export function isInt64(arg: unknown): arg is Int64 {
  return isInteger(arg) && arg <= INT64_MAX
}

export const JS_MAX_SAFE_INT: number = 2 ** 53 - 1
export const JS_MIN_SAFE_INT: number = -JS_MAX_SAFE_INT

export function isIeee754(arg: unknown): arg is Ieee754 {
  return isDouble(arg) || (isInteger(arg) && arg >= JS_MIN_SAFE_INT && arg <= JS_MAX_SAFE_INT)
}

export function toIeee754(arg: number): Ieee754 | null {
  return (
    (isInteger(arg) || isFloatInt(arg)) && arg >= JS_MIN_SAFE_INT && arg <= JS_MAX_SAFE_INT ? (int(arg) as Ieee754Int)
    : isDouble(arg) ? arg
    : null
  )
}

const numRe = /^-?\d+(?:\.\d+)?$/

export type StrLikeNum = Brand<string, 'StrLikeNum'>

export function isNumberLike(arg: string): arg is StrLikeNum {
  return !!match(arg, numRe)
}

const digitsRe = /^[0-9]+$/

export function isDigitsOnly(arg: string): boolean {
  return !!match(arg, digitsRe)
}

// export function parseInt(arg: unknown, base?: number | null): Int | NaN {
//   // prettier-ignore
//   return isNumber(arg) ? int(arg, base) as Int
//     : type(arg) === 'string' ? int(trim(arg as string), base) as Int
//     : NaN as NaN
// }

export function parseInt(arg: unknown, base?: number | null): Int | NaN {
  if (arg === null || (!isNumber(arg) && !isString(arg))) {
    return NaN as NaN
  }

  let radix = base === null ? 0 : int(base)
  if (radix !== 0 && (radix < 2 || radix > 36)) {
    return NaN as NaN
  }

  // Per ECMA-262, non-string values (including numbers like 0.0000005 -> '5e-7') are converted to string first
  let str = trim(isNumber(arg) ? `${arg}` : (arg as string))
  if (!str) return NaN as NaN

  let sign = ''
  if (index(str, '+') === 0) {
    str = substr(str, 1)
  } else if (index(str, '-') === 0) {
    sign = '-'
    str = substr(str, 1)
  }

  // Handle '0x'/'0X' hex prefix when radix is 0 (unspecified) or 16
  if ((radix === 0 || radix === 16) && (index(str, '0x') === 0 || index(str, '0X') === 0)) {
    radix = 16
    str = substr(str, 2)
  } else if (radix === 0) {
    // Prevent ucode's underlying strtoll() from treating leading '0' as octal
    radix = 10
  }

  // Validate that the first character is a valid digit in the target radix;
  // otherwise ucode's int() returns 0 or null instead of NaN
  const first = ord(str, 0)
  if (first === null) return NaN as NaN

  const digit =
    first >= 48 && first <= 57 ? first - 48
    : first >= 65 && first <= 90 ? first - 55
    : first >= 97 && first <= 122 ? first - 87
    : 36

  if (digit >= radix) return NaN as NaN

  const res = int(`${sign}${str}`, radix)
  return (res === null ? NaN : res) as Int | NaN
}

export function parseFloat(arg: unknown): Double {
  if (isInteger(arg)) return (arg + 0.0) as Double
  if (isDouble(arg)) return arg
  if (arg === null || type(arg) !== 'string') return NaN as NaN

  let str = trim(arg as string)

  if (!str) return NaN as NaN

  let isNegative = false
  if (index(str, '+') === 0) {
    str = substr(str, 1)
  } else if (index(str, '-') === 0) {
    isNegative = true
    str = substr(str, 1)
  }

  if (index(str, 'Infinity') === 0) {
    return (isNegative ? -Infinity : Infinity) as Double
  }

  let hasDigits = false
  let hasDot = false
  let expIdx: number | null = null
  let hasExpDigits = false
  let stripIdx: number | null = null

  for (let idx = 0, len = length(str); idx < len; idx++) {
    const ch = ord(str, idx)
    if (ch === null) {
      stripIdx = idx
      break
    }

    // 0-9
    if (ch >= 48 && ch <= 57) {
      if (expIdx === null) {
        hasDigits = true
      } else {
        hasExpDigits = true
      }
      continue
    }

    // '.' (allowed only once and only before 'e'/'E')
    if (ch === 46 && !hasDot && expIdx === null) {
      hasDot = true
      continue
    }

    // 'e' (101) or 'E' (69) — allowed only if preceded by at least one digit (e.g., '1e5' or '.5e5')
    if ((ch === 101 || ch === 69) && hasDigits && expIdx === null) {
      expIdx = idx
      continue
    }

    // '+' (43) or '-' (45) — allowed only immediately after 'e'/'E'
    if ((ch === 43 || ch === 45) && expIdx !== null && idx === expIdx + 1) {
      continue
    }

    stripIdx = idx
    break
  }

  if (stripIdx !== null) {
    str = substr(str, 0, stripIdx)
  }

  // No digits found at all (e.g., ".", "+.", "e10") -> NaN
  if (!hasDigits) return NaN as Double

  // Backtrack to 'e'/'E' if exponent has no digits (e.g., "12e" or "12e+abc" -> "12")
  if (expIdx !== null && !hasExpDigits) {
    str = substr(str, 0, expIdx)
  }

  // Unary '+' in ucode may return UC_INTEGER for plain integer strings (e.g., +'42' -> 42).
  // Adding 0.0 ensures the runtime type is always 'double' while preserving -0.0.
  const num = +str
  return (isNegative && num === 0 ? -0.0 : num + 0.0) as Double

  // if (index(str, '.') !== -1) {
  //   str = trim(str, '0')
  // } else if (index(str, '0') === 0) {
  //   str = ltrim(str, '0')
  //   str = !str ? '0' : str
  // }

  // if (index(str, '.') === 0) {
  //   str = `0${str}`
  // }

  // if (index(str, '.') === length(str) - 1) {
  //   str = substr(str, 0, -1)
  // }

  // let stripIdx: number | null = null
  // let firstDotIdx: number | null = null

  // for (let idx = 0, len = length(str); idx < len; idx++) {
  //   const charOrd = ord(str, idx)

  //   if (charOrd !== null) {
  //     // dot
  //     if (charOrd === 46) {
  //       firstDotIdx ??= idx
  //     }

  //     // dot and 0-9
  //     if ((charOrd === 46 && firstDotIdx === idx) || (charOrd >= 48 && charOrd <= 57)) {
  //       continue
  //     }
  //   }

  //   stripIdx = idx
  //   break
  // }

  // if (stripIdx !== null) {
  //   str = substr(str, 0, stripIdx)
  // }

  // if (!str) return NaN as NaN

  // str = index(str, '.') === -1 ? `${str}.0` : str
  // str = isNegative && str !== '0.0' ? `-${str}` : str

  // return +str as Double
}

export function round(arg: number): Int {
  return (arg >= 0 ? int(arg + 0.5) : int(arg - 0.5)) as Int
}

export function floor(arg: number): Int {
  return (arg < int(arg) ? int(arg) - 1 : int(arg)) as Int
}

export function ceil(arg: number): Int {
  return (arg > int(arg) ? int(arg) + 1 : int(arg)) as Int
}

export function min(...values: number[]): number {
  let result = Infinity

  assert(isArray(values) && length(values) > 0)

  for (const value of values) {
    assert(isNumber(value))
    result = value < result ? value : result
  }

  return result
}

export function max(...values: number[]): number {
  let result = -Infinity

  assert(isArray(values) && length(values) > 0)

  for (const value of values) {
    // assert(isNumber(value))
    result = value > result ? value : result
  }

  return result
}

export function toFixed(num: number, digits?: number | null): string {
  assert(isNumber(num), 'Expected a number')

  const d = digits !== null ? int(digits) : 0
  assert(d >= 0 && d <= 100, 'toFixed() digits argument must be between 0 and 100')

  if (isNaN(num)) return 'NaN'
  if (num === Infinity) return 'Infinity'
  if (num === -Infinity) return '-Infinity'

  if (num >= 1e21 || num <= -1e21) {
    return toString(num)
  }

  const res = sprintf(`%.${d}f`, num)

  if (match(res, /^-0(\.0+)?$/)) {
    return substr(res, 1)
  }

  return res
}

// /**
//  * Checks if `n` is between start and up to, but not including, end.
//  * If end is not specified, it's set to start with start then set to `0`.
//  * If start is greater than end the params are swapped to support negative ranges.
//  *
//  * @returns {boolean} `true` if `num` is within `min` (inclusive) and max (exclusive)
//  */
// export function inRange(num: number, min: number, max?: number | null): boolean {
//   if (isNullable(max)) {
//     max = min
//     min = 0
//   } else if (min > max) {
//     ;[min, max] = [max, min]
//   }

//   return num >= min && num < max
// }

export function createRange(minVal?: number | null | undefined, maxVal?: number | null | undefined): { min: number; max: number } {
  minVal = isNonNullable(minVal) ? minVal : -Infinity
  maxVal = isNonNullable(maxVal) ? maxVal : Infinity

  if (minVal > maxVal) {
    ;[minVal, maxVal] = [maxVal, minVal]
  }

  return {
    min: minVal,
    max: maxVal,
  }
}

export function clamp(num: number, upper: number): number
export function clamp(num: number, lower: number, upper: number): number
export function clamp(arg: number, lowerOrUpper: number, upper?: number): number {
  const lower = isNullable(upper) ? -Infinity : lowerOrUpper
  upper = isNullable(upper) ? lowerOrUpper : upper

  const { min, max } = createRange(lower, upper)

  return (
    arg < min ? min
    : arg > max ? max
    : arg
  )
}

// /**
//  * - `1 % 1 === 0.0` === `true`
//  * - `1 % 1.0 === 0` === `false`
//  * - `remainder(1, 1) === 0` === `true`
//  * - `remainder(1, 1.0) === 0` === `true`
//  */
// export function remainder(n1: number, n2: number): number {
//   return floatInt2int(n1 % n2)
// }

// /**
//  * - `2 / 3` === `0`
//  * - `divide(2, 3)` === `0.66666666666667`
//  */
// export function divide(...args: number[]): number {
//   const start = args[0]

//   if (isNullable(start)) return NaN

//   let result = num2float(start)
//   for (let idx = 1, len = length(args); idx < len; idx++) {
//     const next = args[idx]

//     if (isNullable(next)) return NaN

//     result = result / next
//   }

//   return floatInt2int(result)
// }

/*
```js
console.log(
  JSON.stringify(
    [
      '',
      '-',
      ' ',
      ' 0 ',
      ' -0 ',
      ' -0.0 ',
      ' 0.1 ',
      ' -0.1 ',
      ' 001. ',
      ' 001.100 ',
      ' .1 ',
      ' -.1 ',
      ' - 0.1 ',
      ' -1.2 ',
      ' -1.2.3 ',
      ' -1.2a ',
      ' -+1.2 ',
      ' +-1.2 ',
      'InfInity',
      'Infinity',
      '-Infinity',
      ' Infinity',
      'Infinity qwe',
      ' -Infinity',
      '+-Infinity',
      '-+Infinity',
      12,
      12.34,
    ].map((src) => ({
      src,
      parseInt: {
        val: `${parseInt(src, 10)}`,
        json: `parseInt`(src, 10)
      },
      parseFloat: {
        val: `${parseFloat(src)}`,
        json: parseFloat(src)
      }
    })),
    null,
    2,
  ),
)
```
```ucode
const jsResult = [
  {
    src: '',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: '-',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: ' ',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: ' 0 ',
    parseInt: {
      val: '0',
      json: 0,
    },
    parseFloat: {
      val: '0',
      json: 0,
    },
  },
  {
    src: ' -0 ',
    parseInt: {
      val: '0',
      json: 0,
    },
    parseFloat: {
      val: '0',
      json: 0,
    },
  },
  {
    src: ' -0.0 ',
    parseInt: {
      val: '0',
      json: 0,
    },
    parseFloat: {
      val: '0',
      json: 0,
    },
  },
  {
    src: ' 0.1 ',
    parseInt: {
      val: '0',
      json: 0,
    },
    parseFloat: {
      val: '0.1',
      json: 0.1,
    },
  },
  {
    src: ' -0.1 ',
    parseInt: {
      val: '0',
      json: 0,
    },
    parseFloat: {
      val: '-0.1',
      json: -0.1,
    },
  },
  {
    src: ' 001. ',
    parseInt: {
      val: '1',
      json: 1,
    },
    parseFloat: {
      val: '1',
      json: 1,
    },
  },
  {
    src: ' 001.100 ',
    parseInt: {
      val: '1',
      json: 1,
    },
    parseFloat: {
      val: '1.1',
      json: 1.1,
    },
  },
  {
    src: ' .1 ',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: '0.1',
      json: 0.1,
    },
  },
  {
    src: ' -.1 ',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: '-0.1',
      json: -0.1,
    },
  },
  {
    src: ' - 0.1 ',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: ' -1.2 ',
    parseInt: {
      val: '-1',
      json: -1,
    },
    parseFloat: {
      val: '-1.2',
      json: -1.2,
    },
  },
  {
    src: ' -1.2.3 ',
    parseInt: {
      val: '-1',
      json: -1,
    },
    parseFloat: {
      val: '-1.2',
      json: -1.2,
    },
  },
  {
    src: ' -1.2a ',
    parseInt: {
      val: '-1',
      json: -1,
    },
    parseFloat: {
      val: '-1.2',
      json: -1.2,
    },
  },
  {
    src: ' -+1.2 ',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: ' +-1.2 ',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: 'InfInity',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: 'Infinity',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'Infinity',
      json: null,
    },
  },
  {
    src: '-Infinity',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: '-Infinity',
      json: null,
    },
  },
  {
    src: ' Infinity',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'Infinity',
      json: null,
    },
  },
  {
    src: 'Infinity qwe',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'Infinity',
      json: null,
    },
  },
  {
    src: ' -Infinity',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: '-Infinity',
      json: null,
    },
  },
  {
    src: '+-Infinity',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: '-+Infinity',
    parseInt: {
      val: 'NaN',
      json: null,
    },
    parseFloat: {
      val: 'NaN',
      json: null,
    },
  },
  {
    src: 12,
    parseInt: {
      val: '12',
      json: 12,
    },
    parseFloat: {
      val: '12',
      json: 12,
    },
  },
  {
    src: 12.34,
    parseInt: {
      val: '12',
      json: 12,
    },
    parseFloat: {
      val: '12.34',
      json: 12.34,
    },
  },
] as const

const cases = map(jsResult, ({ src, ...js }) => ({
  src,
  int: int(src, 10),
  parseInt: {
    val: {
      js: js.parseInt.val,
      uc: `${parseInt(src, 10)}`,
    },
    json: {
      js: js.parseInt.json,
      uc: parseInt(src, 10),
    },
  },
  '+': +src,
  parseFloat: {
    val: {
      js: js.parseFloat.val,
      uc: `${parseFloat(src)}`,
    },
    json: {
      js: js.parseFloat.json,
      uc: parseFloat(src),
    },
  },
}))

console.log(cases)
```
*/
