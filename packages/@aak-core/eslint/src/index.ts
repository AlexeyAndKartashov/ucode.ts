/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Linter } from 'eslint'
import js from '@eslint/js'
import prettier from 'eslint-config-prettier/flat'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

const config: Linter.Config[] = defineConfig(
  { ignores: ['dist/**'] },
  {
    name: '@aak-core/eslint/javascript',
    files: ['**/*.{js,cjs,mjs}'],

    extends: [js.configs.recommended],
    rules: {
      'no-unused-expressions': ['error', { allowShortCircuit: true }],
    },
  },
  {
    name: '@aak-core/eslint/typescript',
    files: ['**/*.{ts,cts,mts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true }],
      '@typescript-eslint/no-unused-vars': ['error', { args: 'all', argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-this-alias': ['error', { allowedNames: ['self'] }],
    },
  },
  prettier,
)

export default config
