import { describe } from 'vitest'
import { configurePathMock } from './helpers/configurePathMock.ts'
import { formatPathCases } from './helpers/test-cases/formatPathCases.ts'

configurePathMock({ platform: 'posix' })

describe('formatPath posix', () => {
  formatPathCases()
})
