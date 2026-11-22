import base from '@aak-core/eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const files = ['*.ts', 'tools/**/*.ts']

export default defineConfig(
  globalIgnores(['**/*.js', '**/*.cjs', '**/*.mjs']),
  ...base.filter((config) => config.name !== '@aak-core/eslint/javascript').map((config) => ({ ...config, files })),
  {
    files,
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
)
