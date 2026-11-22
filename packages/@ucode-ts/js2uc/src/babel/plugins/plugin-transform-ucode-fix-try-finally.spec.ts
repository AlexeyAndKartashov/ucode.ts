/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixTryFinally } from './plugin-transform-ucode-fix-try-finally.ts'

describe('plugin-transform-ucode-fix-try-finally', () => {
  const plugins = [pluginTransformUcodeFixTryFinally]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works', async () => {
    await expect.soft(
      transform(`
      try {
        return 1;
      } finally {
        print('done');
      }
    `),
    ).resolves.toMatchInlineSnapshot(`
      "let _finally;
      _finally = function () {
        print('done');
      };
      try {
        return _finally(), 1;
      } catch (_e) {
        _finally(), die(_e);
      }
      _finally();"
    `)
  })

  it('should works in iterators', async () => {
    await expect.soft(
      transform(`
      for (let i = 0; i < 5; i++) {
        try {
          print(i);
        } finally {
          break;
        }
      }
    `),
    ).resolves.toMatchInlineSnapshot(`
      "for (let i = 0; i < 5; i++) {
        try {
          print(i);
        } catch (_e) {
          break;
          die(_e);
        }
        break;
      }"
    `)
    await expect.soft(
      transform(`
      for (let i = 0; i < 5; i++) {
        try {
          print(i);
        } finally {
          continue;
        }
      }
    `),
    ).resolves.toMatchInlineSnapshot(`
      "for (let i = 0; i < 5; i++) {
        try {
          print(i);
        } catch (_e) {
          continue;
          die(_e);
        }
        continue;
      }"
    `)
  })
})
