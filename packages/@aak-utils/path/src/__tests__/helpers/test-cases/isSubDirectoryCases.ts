/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { expect, it } from 'vitest'
import { isSubDirectory } from '../../../isSubDirectory.ts'

export function isSubDirectoryCases() {
  it('should be correct with posix', () => {
    expect.soft(isSubDirectory('/opt/projects', '/opt/projects/project')).toBe(true)
    expect.soft(isSubDirectory('/opt/projects/project', '/opt/projects')).toBe(false)
    expect.soft(isSubDirectory('/opt/projects', './project')).toBe(false)
    expect.soft(isSubDirectory('/opt/projects/', './project')).toBe(false)
  })

  it('should be correct with win32', () => {
    expect.soft(isSubDirectory('D:/projects', 'D:/projects/project')).toBe(true)
    expect.soft(isSubDirectory('D:/projects/project', 'D:/projects')).toBe(false)
    expect.soft(isSubDirectory('D:/projects', './project')).toBe(false)
    expect.soft(isSubDirectory('D:/projects/', './project')).toBe(false)

    expect.soft(isSubDirectory('D:\\projects', 'D:\\projects\\project')).toBe(true)
    expect.soft(isSubDirectory('D:\\projects\\project', 'D:\\projects')).toBe(false)
    expect.soft(isSubDirectory('D:\\projects', '.\\project')).toBe(false)
    expect.soft(isSubDirectory('D:\\projects\\', '.\\project')).toBe(false)
  })
}
