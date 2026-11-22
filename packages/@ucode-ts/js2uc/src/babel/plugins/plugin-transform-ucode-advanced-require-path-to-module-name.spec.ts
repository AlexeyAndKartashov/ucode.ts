/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeAdvancedRequirePathToModuleName } from './plugin-transform-ucode-advanced-require-path-to-module-name.ts'

describe('plugin-transform-ucode-advanced-require-path-to-module-name', () => {
  const plugins = [pluginTransformUcodeAdvancedRequirePathToModuleName]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should dont transform ucm-name', async () => {
    await expect.soft(transform(`require('some.module')`)).resolves.toBe(`require('some.module');`)
  })

  it('should dont transform variable argument', async () => {
    await expect.soft(transform(`require('some/' + 'module.uc')`)).resolves.toBe(`require('some/' + 'module.uc');`)
    await expect.soft(transform(`require(moduleNameVar)`)).resolves.toBe(`require(moduleNameVar);`)
  })

  it('should transform module path to ucm-name', async () => {
    await expect.soft(transform(`require('./path/to/module.uc')`)).resolves.toBe(`require('path.to.module');`)
  })

  it(`should throw exception on invalid path or ucm-name`, async () => {
    await expect.soft(transform(`require('/path/to/module.uc')`)).rejects.toThrowError()
    await expect.soft(transform(`require('../path/to/module.uc')`)).rejects.toThrowError()
    await expect.soft(transform(`require('./path/to/module-name.uc')`)).rejects.toThrowError()
    await expect.soft(transform(`require('module-name')`)).rejects.toThrowError()
  })
})
