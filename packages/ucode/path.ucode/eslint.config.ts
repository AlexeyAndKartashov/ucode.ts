import { lib } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(...lib, {
  languageOptions: {
    parserOptions: {
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
