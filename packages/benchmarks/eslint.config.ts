import base from '@aak-core/eslint'
import { compatibility } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  {
    name: 'benchmarks/typescript',
    files: ['**/*.ts'],
    ignores: ['**/*.uc.ts'],
    extends: base,
  },
  {
    name: 'benchmarks/ucode',
    files: ['**/*.uc.ts'],
    extends: [base, compatibility],
  },
  {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
)
