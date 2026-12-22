import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    server: {
      deps: {
        external: [/packages\/@ucode-ts\/js2uc/],
      },
    },
  },
})
