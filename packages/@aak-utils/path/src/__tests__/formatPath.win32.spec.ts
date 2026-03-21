import { describe } from 'vitest'
import { configurePathMock } from './helpers/configurePathMock.ts'
import { formatPathCases } from './helpers/test-cases/formatPathCases.ts'

configurePathMock({ platform: 'win32' })

describe('formatPath win32', () => {
  formatPathCases()
})
