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
  module.exports = { asd: 123 }
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const module = {
  exports: {}
};
let {
  exports
} = module;
module.exports = {
  asd: 123
};
exports.qwe = [];
function fn() {
  const module = {
    exports: {}
  };
  module.exports = {
    asd: 123
  };
}
return module.exports;"
      `)

    await expect.soft(
      transform(`
module.exports = { asd: 123 }
exports.qwe = []
module.exports = { zxc: 321 }
      `),
    ).resolves.toMatchInlineSnapshot(`
"const module = {
  exports: {}
};
let {
  exports
} = module;
module.exports = {
  asd: 123
};
exports.qwe = [];
module.exports = {
  zxc: 321
};
return module.exports;"
      `)

    await expect.soft(
      transform(`
const data = { asd: 123 }
module.exports = data
      `),
    ).resolves.toMatchInlineSnapshot(`
"const module = {
  exports: {}
};
let {
  exports
} = module;
const data = {
  asd: 123
};
module.exports = data;
return module.exports;"
      `)

    await expect.soft(
      transform(`
const data = { asd: 123 }
module.exports = data
      `),
    ).resolves.toMatchInlineSnapshot(`
"const module = {
  exports: {}
};
let {
  exports
} = module;
const data = {
  asd: 123
};
module.exports = data;
return module.exports;"
      `)

    await expect(
      transform(`
const module = { exports: {} }
module.exports = { asd: 123 }
      `),
    ).resolves.toMatchInlineSnapshot(`
      "const module = {
        exports: {}
      };
      module.exports = {
        asd: 123
      };"
    `)
  })
})
