import tsConfig from '@aak-core/eslint'
import { base as ucodeConfig } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  {
    name: 'benchmarks/typescript',
    extends: tsConfig,
    files: ['src/**/*.ts'],
    ignores: ['**/*.uc.ts'],
  },
  {
    name: 'benchmarks/ucode',
    extends: ucodeConfig,
    files: ['src/**/*.uc.ts'],
  },
  {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
)
