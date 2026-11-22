/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixDollarInVariableName } from './plugin-transform-ucode-fix-dollar-in-variable-name.ts'

describe('plugin-transform-ucode-fix-dollar-in-variable-name', () => {
  const plugins = [pluginTransformUcodeFixDollarInVariableName]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(
      transform(`
      const $var_name = 123
      const $$var_name = 123
      const var$name = 123
      const var$$name = 123
      let var_name$ = 123
      const var_name$$ = 123
      function test$() {
        const var$ = 321
        let $var$ = 123
      }
    `),
    ).resolves.toMatchInlineSnapshot(`
        "const _var_name = 123;
        const _var_name2 = 123;
        const _var_name3 = 123;
        const _var__name = 123;
        let _var_name_ = 123;
        const _var_name__ = 123;
        function _test_() {
          const _var_ = 321;
          let _var_2 = 123;
        }"
      `)
  })
})
