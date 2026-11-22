/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { vi } from 'vitest'

export function cwdMock(cwd: string) {
  return vi.spyOn(process, 'cwd').mockReturnValue(cwd)
}
