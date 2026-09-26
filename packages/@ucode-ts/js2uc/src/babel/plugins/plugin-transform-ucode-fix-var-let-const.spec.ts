import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixVarLetConst } from './plugin-transform-ucode-fix-var-let-const.ts'

describe('plugin-transform-ucode-fix-var-let-const', () => {
  const plugins = [pluginTransformUcodeFixVarLetConst]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly with vars', async () => {
    await expect.soft(
      transform(`
      var v = 123
      var v2 = 123
      v2 = 321
      const c = 123
      let l = 123
      let q = 123
      q += 321
    `),
    ).resolves.toMatchInlineSnapshot(`
      "const v = 123;
      let v2 = 123;
      v2 = 321;
      const c = 123;
      const l = 123;
      let q = 123;
      q += 321;"
    `)
  })

  it('should works correctly with vars in loops', async () => {
    await expect.soft(
      transform(`
      for (var itemIn in []) {}
      for (var itemIn2 in []) {
        itemIn2 = ''
      }
      for (var itemOf of []) {}
      for (var itemOf2 of []) {
        itemIn2 = ''
      }
      for (let item in []) {}
      for (let item of []) {}
      for (const item in []) {}
      for (const item of []) {}
    `),
    ).resolves.toMatchInlineSnapshot(`
      "for (let itemIn in []) {}
      for (let itemIn2 in []) {
        itemIn2 = '';
      }
      for (let itemOf of []) {}
      for (let itemOf2 of []) {
        itemIn2 = '';
      }
      for (let item in []) {}
      for (let item of []) {}
      for (let item in []) {}
      for (let item of []) {}"
    `)
  })
})
