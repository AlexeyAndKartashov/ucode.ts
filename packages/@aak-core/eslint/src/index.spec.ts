/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'
import config from './index.ts'

const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: config })

describe('@aak-core/eslint', () => {
  it('lints JavaScript with the recommended ESLint rules', async () => {
    const [result] = await eslint.lintText('missing()', { filePath: 'example.js' })

    expect(result?.messages).toMatchObject([{ ruleId: 'no-undef', severity: 2 }])
  })

  it('parses TypeScript without a tsconfig and warns about explicit any', async () => {
    const [result] = await eslint.lintText('export const read = (_unused: string, value: any) => value', {
      filePath: 'example.ts',
    })

    expect(result?.messages).toMatchObject([{ ruleId: '@typescript-eslint/no-explicit-any', severity: 1 }])
  })

  it('allows short-circuit calls without allowing unused expressions', async () => {
    const [result] = await eslint.lintText('declare const run: () => void\nrun && run()\nrun', {
      filePath: 'example.ts',
    })

    expect(result?.messages).toMatchObject([{ ruleId: '@typescript-eslint/no-unused-expressions', line: 3 }])
  })
})
