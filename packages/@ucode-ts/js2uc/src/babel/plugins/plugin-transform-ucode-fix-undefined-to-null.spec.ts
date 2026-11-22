/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixUndefinedToNull } from './plugin-transform-ucode-fix-undefined-to-null.ts'

describe('plugin-transform-ucode-fix-undefined-to-null', () => {
  const plugins = [pluginTransformUcodeFixUndefinedToNull]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(
      transform(`
        let lu = undefined
        let lv = void 0
        const cu = undefined
        const cv = void 0
      `),
    ).resolves.toMatchInlineSnapshot(`
      "let lu = null;
      let lv = null;
      const cu = null;
      const cv = null;"
    `)
    await expect.soft(
      transform(`
        let undefined = 123
        print(undefined)
      `),
    ).resolves.toMatchInlineSnapshot(`
      "let undefined = 123;
      print(undefined);"
    `)
  })
})
