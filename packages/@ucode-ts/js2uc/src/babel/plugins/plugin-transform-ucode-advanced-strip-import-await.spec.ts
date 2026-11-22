/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeAdvancedStripImportAwait } from './plugin-transform-ucode-advanced-strip-import-await.ts'

describe('plugin-transform-ucode-advanced-strip-import-await', () => {
  const plugins = [pluginTransformUcodeAdvancedStripImportAwait]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it(`should transform 'await import()'`, async () => {
    await expect.soft(transform(`await import('module')`)).resolves.toBe(`import('module');`)
    await expect.soft(transform(`(await import('module')).returned`)).resolves.toBe(`(import('module')).returned;`)
  })

  it(`should throw exception on 'async function()'`, async () => {
    await expect.soft(transform(`async function something() {}`)).rejects.toThrowError()
  })

  it(`should throw exception on 'await' without 'import()'`, async () => {
    await expect.soft(transform(`await something()`)).rejects.toThrowError()
  })
})
