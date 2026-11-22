/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixInOperator } from './plugin-transform-ucode-fix-in-operator.ts'

describe('plugin-transform-ucode-fix-in-operator', () => {
  const plugins = [pluginTransformUcodeFixInOperator]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly with ForInStatement', async () => {
    await expect.soft(
      transform(`
for (const key in obj) {
  obj[key] = obj[key] + key;
  print(obj[key]);
}
    `),
    ).resolves.toMatchInlineSnapshot(`
"let _obj = obj;
while (_obj) {
  /* js2uc-ignore */
  for (const key in _obj) {
    obj[key] = obj[key] + key;
    print(obj[key]);
  }
  _obj = proto(_obj);
}"
      `)

    await expect.soft(
      transform(`
for (let key in obj.prop) {
  obj.prop[key] = obj.prop[key] + key;
  print(obj.prop[key]);
}
    `),
    ).resolves.toMatchInlineSnapshot(`
"let _obj__prop = obj.prop;
while (_obj__prop) {
  /* js2uc-ignore */
  for (let key in _obj__prop) {
    obj.prop[key] = obj.prop[key] + key;
    print(obj.prop[key]);
  }
  _obj__prop = proto(_obj__prop);
}"
      `)
  })

  it('should works correctly with "in" BinaryExpression', async () => {
    await expect.soft(
      transform(`
const isExists = key in obj;
if (key in obj) {}
    `),
    ).resolves.toMatchInlineSnapshot(`
"function _in(k, o) {
  let _o = o;
  while (_o) {
    /* js2uc-ignore */
    if (k in _o) return true;
    _o = proto(_o);
  }
  return false;
}
const isExists = _in(key, obj);
if (_in(key, obj)) {}"
      `)

    await expect.soft(
      transform(`
if (this[_hasChecks]()) {
  for (const key in shape) {
    assert(!exists(this.shape, key), 'Cannot overwrite keys on object schemas containing refinements.')
  }
}
    `),
    ).resolves.toMatchInlineSnapshot(`
        "if (this[_hasChecks]()) {
          let _shape = shape;
          while (_shape) {
            /* js2uc-ignore */
            for (const key in _shape) {
              assert(!exists(this.shape, key), 'Cannot overwrite keys on object schemas containing refinements.');
            }
            _shape = proto(_shape);
          }
        }"
      `)
  })
})
