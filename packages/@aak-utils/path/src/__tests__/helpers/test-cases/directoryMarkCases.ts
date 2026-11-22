/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { describe, expect, it } from 'vitest'
import { isMarkedAsDirectory, markAsDirectory, removeDirectoryMark } from '../../../directory-mark.ts'

export function directoryMarkCases() {
  describe('markAsDirectory', () => {
    it('should be correct with win32 paths style', () => {
      expect.soft(markAsDirectory('D:\\project')).toBe('D:\\project/')
      expect.soft(markAsDirectory('D:\\project\\')).toBe('D:\\project\\')
      expect.soft(markAsDirectory('D:\\projects/project')).toBe('D:\\projects/project/')
      expect.soft(markAsDirectory('D:/project')).toBe('D:/project/')
      expect.soft(markAsDirectory('D:/project/')).toBe('D:/project/')
    })

    it('should be correct with posix paths style', () => {
      expect.soft(markAsDirectory('/opt/project')).toBe('/opt/project/')
      expect.soft(markAsDirectory('/opt/project/')).toBe('/opt/project/')
    })
  })

  describe('isMarkedAsDirectory', () => {
    it('should be correct with win32 paths style', () => {
      expect.soft(isMarkedAsDirectory('D:\\project')).toBe(false)
      expect.soft(isMarkedAsDirectory('D:\\project\\')).toBe(true)
      expect.soft(isMarkedAsDirectory('D:\\project/')).toBe(true)
      expect.soft(isMarkedAsDirectory('D:\\projects/project')).toBe(false)
      expect.soft(isMarkedAsDirectory('D:\\projects/project\\')).toBe(true)
      expect.soft(isMarkedAsDirectory('D:\\projects/project/')).toBe(true)
      expect.soft(isMarkedAsDirectory('D:/project')).toBe(false)
      expect.soft(isMarkedAsDirectory('D:/project/')).toBe(true)
    })

    it('should be correct with posix paths style', () => {
      expect.soft(isMarkedAsDirectory('/opt/project')).toBe(false)
      expect.soft(isMarkedAsDirectory('/opt/project/')).toBe(true)
    })
  })

  describe('removeDirectoryMark', () => {
    it('should be correct with win32 paths style', () => {
      expect.soft(removeDirectoryMark('D:\\project')).toBe('D:\\project')
      expect.soft(removeDirectoryMark('D:\\project\\')).toBe('D:\\project')
      expect.soft(removeDirectoryMark('D:\\project/')).toBe('D:\\project')
      expect.soft(removeDirectoryMark('D:/project')).toBe('D:/project')
      expect.soft(removeDirectoryMark('D:/project/')).toBe('D:/project')
    })

    it('should be correct with posix paths style', () => {
      expect.soft(removeDirectoryMark('/opt/project')).toBe('/opt/project')
      expect.soft(removeDirectoryMark('/opt/project/')).toBe('/opt/project')
    })
  })
}
