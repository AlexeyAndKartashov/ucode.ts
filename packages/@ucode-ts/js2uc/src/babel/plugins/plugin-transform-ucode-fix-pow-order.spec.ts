/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixPowOrder } from './plugin-transform-ucode-fix-pow-order.ts'

describe('plugin-transform-ucode-fix-pow-order', () => {
  const plugins = [pluginTransformUcodeFixPowOrder]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(transform(`2 ** 3 ** 4 ** 5`)).resolves.toMatchInlineSnapshot(`"2 ** (3 ** (4 ** 5));"`)
    await expect.soft(transform(`(2 ** 3) ** 4`)).resolves.toMatchInlineSnapshot(`"(2 ** 3) ** 4;"`)
  })
})
