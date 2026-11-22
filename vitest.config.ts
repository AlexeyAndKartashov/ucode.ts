import { defineConfig } from 'vitest/config'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    interface ProcessEnv {
      CI?: string
    }
  }
}

export default defineConfig({
  test: {
    testTimeout: process.env.CI ? 15000 : 15000,
  },
})
