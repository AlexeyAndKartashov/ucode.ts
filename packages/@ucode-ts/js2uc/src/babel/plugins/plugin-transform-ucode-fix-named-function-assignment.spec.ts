/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixNamedFunctionAssignment } from './plugin-transform-ucode-fix-named-function-assignment.ts'

describe('plugin-transform-ucode-fix-named-function-assignment', () => {
  const plugins = [pluginTransformUcodeFixNamedFunctionAssignment]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly in declaration', async () => {
    await expect.soft(transform(`const fn = function fn() {}`)).resolves.toMatchInlineSnapshot(`"const fn = function () {};"`)
  })

  it('should works correctly in assignments', async () => {
    await expect.soft(transform(`let fn; fn = function fn() {}`)).resolves.toMatchInlineSnapshot(`
      "let fn;
      fn = function () {};"
    `)
  })
})
