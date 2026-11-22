/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixTypeofToType } from './plugin-transform-ucode-fix-typeof-to-type.ts'

describe('plugin-transform-ucode-fix-typeof-to-type', () => {
  const plugins = [pluginTransformUcodeFixTypeofToType]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(transform(`typeof 'message'`)).resolves.toMatchInlineSnapshot(`"type('message');"`)
  })
})
