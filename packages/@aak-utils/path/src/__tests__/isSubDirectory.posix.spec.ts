/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe } from 'vitest'
import { configurePathMock } from './helpers/configurePathMock.ts'
import { isSubDirectoryCases } from './helpers/test-cases/isSubDirectoryCases.ts'

configurePathMock({ platform: 'posix' })

describe('isSubDirectory posix', () => isSubDirectoryCases())
