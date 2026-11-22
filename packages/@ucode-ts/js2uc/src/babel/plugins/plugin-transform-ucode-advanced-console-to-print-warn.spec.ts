/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeAdvancedConsoleToPrintWarn } from './plugin-transform-ucode-advanced-console-to-print-warn.ts'

describe('plugin-transform-ucode-advanced-console-to-print-warn', () => {
  const plugins = [pluginTransformUcodeAdvancedConsoleToPrintWarn]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should transform "console.log()" to "print()" with "\\n" at the las arg', async () => {
    await expect.soft(transform(`console.log('hello');`)).resolves.toBe(`print('hello', '\\n');`)
  })

  it('should add space between every arg', async () => {
    await expect.soft(transform(`console.log('res:', 42, true);`)).resolves.toBe(`print('res:', ' ', 42, ' ', true, '\\n');`)
  })

  it('should transform "console.error()/.warn()" to "warn()"', async () => {
    await expect.soft(transform(`console.error('fail');`)).resolves.toBe(`warn('fail', '\\n');`)
  })

  it(`should transform "...spread" arguments to "...join(' ', spread)"`, async () => {
    await expect.soft(transform(`console.log('data:', ...items);`)).resolves.toBe(`print('data:', ' ', join(' ', items), '\\n');`)
    await expect.soft(transform(`console.log(...items, 'str');`)).resolves.toBe(`print(join(' ', items), ' ', 'str', '\\n');`)
  })

  it('should be correct with complex expressions', async () => {
    await expect.soft(transform(`console.log(1 + 1, 'is', type(x));`)).resolves.toBe(`print(1 + 1, ' ', 'is', ' ', type(x), '\\n');`)
  })

  it('should be correct with empty args', async () => {
    await expect.soft(transform(`console.log()`)).resolves.toBe(`print('\\n');`)
  })
})
