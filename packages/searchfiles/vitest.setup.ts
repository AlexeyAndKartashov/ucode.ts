import { vi, beforeAll } from 'vitest'
import { fs, vol } from 'memfs'

vi.mock('node:fs', () => ({ ...fs }))
vi.mock('node:fs/promises', () => ({ ...fs.promises }))

beforeAll(() => {
  vol.reset()
  vi.clearAllMocks()
})
