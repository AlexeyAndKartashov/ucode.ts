import { describe } from 'vitest'
import { configurePathMock } from './helpers/configurePathMock.ts'
import { isSubDirectoryCases } from './helpers/test-cases/isSubDirectoryCases.ts'

configurePathMock({ platform: 'win32' })

describe('isSubDirectory win32', () => isSubDirectoryCases())
