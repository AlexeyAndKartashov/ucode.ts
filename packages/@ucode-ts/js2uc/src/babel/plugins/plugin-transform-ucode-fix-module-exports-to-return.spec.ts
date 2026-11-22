/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixModuleExportsToReturn } from './plugin-transform-ucode-fix-module-exports-to-return.ts'

describe('plugin-transform-ucode-fix-module-exports-to-return', () => {
  const plugins = [pluginTransformUcodeFixModuleExportsToReturn]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it(`should transform 'exports'/'module.exports' to 'return'`, async () => {
    await expect.soft(
      transform(`
      module.exports = { asd: 123 }
      exports.qwe = []
      function fn() {
        const module = { exports: {} }
        modules.exports = { asd: 123 }
      }

      module.exports = { zxc: 321 }

      const qwe = 321
    `),
    ).resolves.toMatchInlineSnapshot(`
      "function fn() {
        const module = {
          exports: {}
        };
        modules.exports = {
          asd: 123
        };
      }
      const qwe = 321;
      return {
        asd: 123,
        qwe: [],
        zxc: 321
      };"
    `)
  })
})
