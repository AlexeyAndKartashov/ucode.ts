/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe } from 'vitest'
import { configurePathMock } from './helpers/configurePathMock.ts'
import { formatPathCases } from './helpers/test-cases/formatPathCases.ts'

configurePathMock({ platform: 'win32' })

describe('formatPath win32', () => {
  formatPathCases()
})
