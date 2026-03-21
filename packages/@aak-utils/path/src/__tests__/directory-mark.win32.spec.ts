import { describe } from 'vitest'
import { configurePathMock } from './helpers/configurePathMock.ts'
import { directoryMarkCases } from './helpers/test-cases/directoryMarkCases.ts'

configurePathMock({ platform: 'win32' })

describe('directory mark win32', () => {
  directoryMarkCases()
})
