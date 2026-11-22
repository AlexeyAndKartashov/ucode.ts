/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { babelUc } from '@ucode-ts/js2uc'
import { describe, expect, it } from 'vitest'
import { babelPluginTransformRolldownRemoveToEsmCalls } from './babel-plugin-transform-rolldown-remove-toesm-calls.ts'

describe('babel-plugin-transform-rolldown-remove-toesm-calls', () => {
  const plugins = [babelPluginTransformRolldownRemoveToEsmCalls]
  const transform = async (str: string) => (await babelUc(str, { plugins }))?.code

  it('should works correctly', async () => {
    await expect.soft(transform(`module = __toESM(module);`)).resolves.toMatchInlineSnapshot(`""`)
    await expect.soft(transform(`module = __toESM(require('module'))`)).resolves.toMatchInlineSnapshot(`"module = require('module');"`)
  })
})
