/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixThrowToDie } from './plugin-transform-ucode-fix-throw-to-die.ts'

describe('plugin-transform-ucode-fix-throw-to-die', () => {
  const plugins = [pluginTransformUcodeFixThrowToDie]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(transform(`throw 'message'`)).resolves.toMatchInlineSnapshot(`"die('message');"`)
  })
})
