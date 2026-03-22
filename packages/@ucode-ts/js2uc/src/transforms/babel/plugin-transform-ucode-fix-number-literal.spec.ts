import { describe, expect, it } from 'vitest'
import { babelTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixNumberLiteral } from './plugin-transform-ucode-fix-number-literal.ts'

describe('plugin-transform-ucode-fix-number-literal', () => {
  const plugins = [pluginTransformUcodeFixNumberLiteral]
  const transform = async (str: string) => await babelTransform(str, { plugins })

  it('should remove underscores from regular numbers', async () => {
    await expect.soft(transform('const x = 1_000_000;')).resolves.toBe('const x = 1000000;')
  })

  it('should transform small "BigInt" to "NumericLiteralЭ', async () => {
    await expect.soft(transform('const a = 100n;')).resolves.toBe('const a = 100;')
  })

  it('should transform "0n" sa "0"', async () => {
    await expect.soft(transform('const z = 0n;')).resolves.toBe('const z = 0;')
  })

  it('should wrap numbers that are greater then "MAX_SAFE_INTEGER" to "int()"', async () => {
    // 2^53 - 1 = 9007199254740991
    await expect.soft(transform(`const x = 9007199254740995n;`)).resolves.toBe(`const x = int('9007199254740995');`)
  })

  it('should correct transform negative "BigInt"', async () => {
    await expect.soft(transform(`const y = -9007199254740995n;`)).resolves.toBe(`const y = -int('9007199254740995');`)
  })

  it('shoult transform hex ("0x") numbers to decimal or wrap it to "int()"', async () => {
    // small hex -> number
    await expect.soft(transform('const h = 0xAn;')).resolves.toBe('const h = 10;')
    // `big_hex` -> `int("big_hex")`
    // 0xFFFFFFFFFFFFFFFFn = 18446744073709551615
    await expect.soft(transform('const h = 0xFFFFFFFFFFFFFFFFn;')).resolves.toBe(`const h = int('18446744073709551615');`)
  })

  it('should be correct transform double and octal numbers', async () => {
    // 0b1010n = 10
    await expect.soft(transform('const b = 0b1010n;')).resolves.toBe('const b = 10;')
    // 0o777n = 511
    await expect.soft(transform('const o = 0o777n;')).resolves.toBe('const o = 511;')
  })

  it('should be correct with complex expression', async () => {
    await expect
      .soft(transform('const x = -1_000_000_000_000_000_000n << 2n;'))
      .resolves.toBe(`const x = -int('1000000000000000000') << 2;`)
  })
})
