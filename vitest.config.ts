import { defineConfig } from 'vitest/config'

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      CI?: string
    }
  }
}

export default defineConfig({
  test: {
    testTimeout: process.env.CI ? 15000 : undefined,
  },
})
