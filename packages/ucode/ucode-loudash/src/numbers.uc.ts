export function isInteger(arg: unknown): arg is Int {
  return type(arg) === 'int'
}

export function isFloat(arg: unknown): arg is Float {
  return type(arg) === 'double'
}

export function isFloatInt(arg: unknown): arg is Float {
  // js2uc-ignore
  return type(arg) === 'double' && (arg as number) % 1 === 0.0
}

export function isNaN(arg: unknown): arg is NaN {
  // js2uc-ignore
  return /* type(arg) === 'double' && */ arg !== arg
}

export function isNumber(arg: unknown): arg is number {
  return isInteger(arg) || isFloat(arg)
}

export function isInfinite(arg: number): arg is Float {
  // js2uc-ignore
  return arg === Infinity || arg === -Infinity
}

export function isFinite(arg: number): boolean {
  // js2uc-ignore
  return isNumber(arg) && !isInfinite(arg)
}

export const UINT32_MAX = 0xffffffff as UInt32
export const UINT64_MAX = 0xffffffffffffffff as UInt32
export const INT64_MIN = (-0x7fffffffffffffff - 1) as Int
export const INT64_MAX = 0x7fffffffffffffff as Int

export function isUint32(arg: unknown): arg is UInt32 {
  return isInteger(arg) && arg >= 0 && arg <= UINT32_MAX
}

export function isUint64(arg: unknown): arg is UInt64 {
  return isInteger(arg) && arg >= 0
}

export function isInt64(arg: unknown): arg is UInt64 {
  return isInteger(arg) && arg >= INT64_MIN && arg <= INT64_MAX
}

export const JS_MAX_SAFE_INT: number = 2 ** 53 - 1
export const JS_MIN_SAFE_INT: number = -JS_MAX_SAFE_INT

export function toJsNumber(arg: number): JsNumber | null {
  return (
    (isInteger(arg) || isFloatInt(arg)) && arg >= JS_MIN_SAFE_INT && arg <= JS_MAX_SAFE_INT ? (int(arg, 10) as JsInt)
    : isFloat(arg) ? arg
    : null
  )
}

/*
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
*/

export function parseInt(arg: unknown, base?: number | null): Int | NaN {
  // prettier-ignore
  return isNumber(arg) ? int(arg, base) as Int
    : type(arg) === 'string' ? int(trim(arg as string), base) as Int
    : NaN as NaN
}

export function parseFloat(arg: unknown): Float {
  if (isInteger(arg)) return (arg + 0.0) as Float
  if (isFloat(arg)) return arg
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
    return (isNegative ? -Infinity : Infinity) as Float
  }

  if (index(str, '.') !== -1) {
    str = trim(str, '0')
  } else if (index(str, '0') === 0) {
    str = ltrim(str, '0')
    str = !str ? '0' : str
  }

  if (index(str, '.') === 0) {
    str = `0${str}`
  }

  if (index(str, '.') === length(str) - 1) {
    str = substr(str, 0, -1)
  }

  let stripIdx: number | null = null
  let firstDotIdx: number | null = null

  for (let idx = 0, len = length(str); idx < len; idx++) {
    const charOrd = ord(str, idx)

    if (charOrd !== null) {
      // dot
      if (charOrd === 46) {
        firstDotIdx ??= idx
      }

      // dot and 0-9
      if ((charOrd === 46 && firstDotIdx === idx) || (charOrd >= 48 && charOrd <= 57)) {
        continue
      }
    }

    stripIdx = idx
    break
  }

  if (stripIdx !== null) {
    str = substr(str, 0, stripIdx)
  }

  if (!str) return NaN as NaN

  str = index(str, '.') === -1 ? `${str}.0` : str
  str = isNegative && str !== '0.0' ? `-${str}` : str

  return +str as Float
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

export function min(a: number, b: number): number {
  return a < b ? a : b
}

export function max(a: number, b: number): number {
  return a > b ? a : b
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
