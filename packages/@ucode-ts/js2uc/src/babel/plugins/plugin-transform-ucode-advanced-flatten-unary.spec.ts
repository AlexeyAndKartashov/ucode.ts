/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeAdvancedFlattenUnary } from './plugin-transform-ucode-advanced-flatten-unary.ts'

describe('plugin-transform-ucode-advanced-flatten-unary', () => {
  const plugins = [pluginTransformUcodeAdvancedFlattenUnary]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(transform(`+y`)).resolves.toMatchInlineSnapshot(`"+y;"`)
    await expect.soft(transform(`+(y)`)).resolves.toMatchInlineSnapshot(`"+(y);"`)
    await expect.soft(transform(`+(-y)`)).resolves.toMatchInlineSnapshot(`"-y;"`)
    await expect.soft(transform(`+-(y)`)).resolves.toMatchInlineSnapshot(`"-(y);"`)
    await expect.soft(transform(`+(-y)`)).resolves.toMatchInlineSnapshot(`"-y;"`)
    await expect.soft(transform(`-+-(-y)`)).resolves.toMatchInlineSnapshot(`"-y;"`)
    await expect.soft(transform(`-+!-(-y)`)).resolves.toMatchInlineSnapshot(`"-!+y;"`)
    await expect.soft(transform(`-+(!-(-y))`)).resolves.toMatchInlineSnapshot(`"-(!+y);"`)
    await expect.soft(transform(`-+(!-(-(y)))`)).resolves.toMatchInlineSnapshot(`"-(!+(y));"`)
  })
})
