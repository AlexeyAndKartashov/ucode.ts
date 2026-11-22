import base from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(...base, {
  languageOptions: {
    parserOptions: {
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
