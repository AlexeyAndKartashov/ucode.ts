/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixExportFunction } from './plugin-transform-ucode-fix-export-function.ts'

describe('plugin-transform-ucode-fix-export-function', () => {
  const plugins = [pluginTransformUcodeFixExportFunction]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  const scRE = /;$/

  it('should add semicolons after exported function', async () => {
    await expect.soft(transform('export function fn() {}')).resolves.toMatch(scRE)
  })

  it('should fix "export default function () {}"', async () => {
    await expect.soft(
      transform(`
      export default function() {}
    `),
    ).resolves.toMatchInlineSnapshot(`
      "function _defaultExportFunction() {}
      ;
      export default _defaultExportFunction;"
    `)

    await expect.soft(
      transform(`
      export default function fn() {}
    `),
    ).resolves.toMatchInlineSnapshot(`
      "function fn() {}
      ;
      export default fn;"
    `)
  })
})
