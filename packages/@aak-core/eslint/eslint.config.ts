import { defineConfig } from 'eslint/config'
import base from './src/index.ts'

export default defineConfig(...base, {
  languageOptions: {
    parserOptions: {
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
