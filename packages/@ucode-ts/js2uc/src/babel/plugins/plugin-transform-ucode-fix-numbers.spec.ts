/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixNumbers } from './plugin-transform-ucode-fix-numbers.ts'

describe('plugin-transform-ucode-fix-numbers', () => {
  const plugins = [pluginTransformUcodeFixNumbers]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  describe('"NumericLiteral" and "BigIntLiteral" fixes', () => {
    it('should remove underscores from regular numbers', async () => {
      await expect.soft(transform('const x = 1_000_000;')).resolves.toBe('const x = 1000000;')
      await expect.soft(transform('const x = 1_000_000_000_000_000_000_000_000;')).resolves.toBe('const x = 1000000000000000000000000;')
    })

    it('should transform "BigIntLiteral" to "NumericLiteral"', async () => {
      await expect.soft(transform('const z = 0n;')).resolves.toBe('const z = 0;')
      await expect.soft(transform('const a = 100n;')).resolves.toBe('const a = 100;')
      await expect.soft(transform(`const x = 1n;`)).resolves.toBe(`const x = 1;`)
      await expect.soft(transform(`const x = -1n;`)).resolves.toBe(`const x = -1;`)
      await expect.soft(transform(`const x = 18446744073709551615;`)).resolves.toBe(`const x = 18446744073709551615;`)
      await expect.soft(transform(`const x = 18446744073709551615n;`)).resolves.toBe(`const x = 18446744073709551615;`)
      await expect.soft(transform(`const x = 18_446_744_073_709_551_615n;`)).resolves.toBe(`const x = 18446744073709551615;`)
      await expect.soft(transform(`const x = -9223372036854775808n;`)).resolves.toBe(`const x = -9223372036854775808;`)
      await expect.soft(transform('const h = 0xAn;')).resolves.toBe('const h = 0xA;')
      await expect.soft(transform('const b = 0b1010n;')).resolves.toBe('const b = 0b1010;')
      await expect.soft(transform('const o = 0o777n;')).resolves.toBe('const o = 0o777;')
      await expect.soft(transform(`const h = 0xffffffffffffffffn;`)).resolves.toBe(`const h = 0xffffffffffffffff;`)
      await expect.soft(transform(`const h = -0xffffffffffffffffn;`)).resolves.toBe(`const h = -0xffffffffffffffff;`)
    })

    it('should be correct with complex expression', async () => {
      await expect.soft(transform('const x = -1_000_000_000_000_000_000n << 2n;')).resolves.toBe(`const x = -1000000000000000000 << 2;`)
    })

    it('should transform dot-leading float numbers with zero-started', async () => {
      await expect.soft(transform('const x = .0')).resolves.toBe(`const x = 0.0;`)
      await expect.soft(transform('const x = .01')).resolves.toBe(`const x = 0.01;`)
      await expect.soft(transform('const x = -.0')).resolves.toBe(`const x = -0.0;`)
      await expect.soft(transform('const x = -.01')).resolves.toBe(`const x = -0.01;`)
      await expect.soft(transform('const x = .1')).resolves.toBe(`const x = 0.1;`)
      await expect.soft(transform('const x = .10')).resolves.toBe(`const x = 0.1;`)
      await expect.soft(transform('const x = -.1')).resolves.toBe(`const x = -0.1;`)
    })

    it(`should remove trailing zero's from fractional part`, async () => {
      await expect.soft(transform('const x = 0.0')).resolves.toBe(`const x = 0.0;`)
      await expect.soft(transform('const x = 0.0000')).resolves.toBe(`const x = 0.0;`)
      await expect.soft(transform('const x = 0.01000')).resolves.toBe(`const x = 0.01;`)
    })
  })
})
