/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixExportFrom } from './plugin-transform-ucode-fix-export-from.ts'

describe('plugin-transform-ucode-fix-export-from', () => {
  const plugins = [pluginTransformUcodeFixExportFrom]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should be correct', async () => {
    await expect.soft(transform(`export * from 'moduleName'`)).rejects.toThrowError(/ucode does not support/)

    await expect.soft(
      transform(`
      import { open } from 'fs';
      export { open }
    `),
    ).resolves.toMatchInlineSnapshot(`
      "import { open } from 'fs';
      const _fs_open = open;
      export { _fs_open as open };"
    `)

    await expect.soft(
      transform(`
      import { open } from 'fs';
      export default open
    `),
    ).resolves.toMatchInlineSnapshot(`
      "import { open } from 'fs';
      const _fs_open = open;
      export default _fs_open;"
    `)

    await expect.soft(
      transform(`
      export { default } from 'moduleName'
    `),
    ).resolves.toMatchInlineSnapshot(`
      "import _moduleName_default from 'moduleName';
      const _moduleName_default2 = _moduleName_default;
      export { _moduleName_default2 as default };"
    `)

    await expect.soft(
      transform(`
      export { default as defaultMethod, methodOne, methodTwo as methodThree } from 'moduleName'
    `),
    ).resolves.toMatchInlineSnapshot(`
      "import _moduleName_default, { methodOne as _moduleName_methodOne, methodTwo as _moduleName_methodTwo } from 'moduleName';
      const _moduleName_default2 = _moduleName_default,
        _moduleName_methodOne2 = _moduleName_methodOne,
        _moduleName_methodTwo2 = _moduleName_methodTwo;
      export { _moduleName_default2 as defaultMethod, _moduleName_methodOne2 as methodOne, _moduleName_methodTwo2 as methodThree };"
    `)

    await expect.soft(
      transform(`
      export { defaultMethod as default, methodTwo, methodThree as methodFour } from 'moduleName'
    `),
    ).resolves.toMatchInlineSnapshot(`
      "import { defaultMethod as _moduleName_defaultMethod, methodTwo as _moduleName_methodTwo, methodThree as _moduleName_methodThree } from 'moduleName';
      const _moduleName_defaultMethod2 = _moduleName_defaultMethod,
        _moduleName_methodTwo2 = _moduleName_methodTwo,
        _moduleName_methodThree2 = _moduleName_methodThree;
      export { _moduleName_defaultMethod2 as default, _moduleName_methodTwo2 as methodTwo, _moduleName_methodThree2 as methodFour };"
    `)

    await expect.soft(
      transform(`
      export function fn () {
        print('export function')
      }
    `),
    ).resolves.toMatchInlineSnapshot(`
      "export function fn() {
        print('export function');
      }"
    `)
  })

  it(`should throw exception on 'export * ...'`, async () => {
    await expect.soft(transform(`export * from 'module'`)).rejects.toThrowError()
  })
})
