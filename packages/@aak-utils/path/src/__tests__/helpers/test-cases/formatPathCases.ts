/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import path from 'node:path'
import pathe from 'pathe'
import { describe, expect, it } from 'vitest'
import { formatPath } from '../../../formatPath.ts'

export function formatPathCases() {
  describe('type: "asis"', () => {
    it('should normalize slashes but keep relative nature', () => {
      expect.soft(formatPath('src\\components\\index.ts')).toBe('src/components/index.ts')
    })

    it('should handle redundant dots', () => {
      expect.soft(formatPath('./src/./../dist/index.js')).toBe('dist/index.js')
    })
  })

  describe('type: "absolute"', () => {
    it('should resolve path against CWD', () => {
      const result = formatPath('src/main.ts', { type: 'absolute' })
      expect.soft(result).toBe(pathe.join(process.cwd(), 'src/main.ts'))
    })

    it('should respect custom cwd option', () => {
      const result = formatPath('main.ts', {
        type: 'absolute',
        cwd: '/other/path',
      })
      expect.soft(result).toBe('/other/path/main.ts')
    })
  })

  describe('type: "relative"', () => {
    it('should calculate relative path from CWD', () => {
      const result = formatPath(pathe.join(process.cwd(), 'src/index.ts'), {
        type: 'relative',
      })
      expect.soft(result).toBe('src/index.ts')
    })

    it('should return "." if input matches CWD', () => {
      const result = formatPath(process.cwd(), { type: 'relative' })
      expect.soft(result).toBe('.')
    })

    it('should return "." instead of empty string for identical paths', () => {
      const result = formatPath('/a/b', { cwd: '/a/b', type: 'relative' })
      expect.soft(result).toBe('.')
    })
  })

  describe('compat: "system"', () => {
    it('should use platform separator (mocked)', () => {
      const result = formatPath('a/b/c', { compat: 'system' })
      expect.soft(result).toBe(['a', 'b', 'c'].join(path.sep))
    })

    it('should preserve directory mark with system separator', () => {
      const result = formatPath('folder/', {
        compat: 'system',
        saveDirectoryMark: true,
      })
      expect.soft(result.endsWith(path.sep)).toBe(true)
    })
  })

  describe('compat: "posix" (Strict Mode)', () => {
    it('should transform Windows drive letter to lowercase root', () => {
      const input = 'C:\\Windows\\System32'
      const result = formatPath(input, { compat: 'posix', type: 'absolute' })
      expect.soft(result).toBe('/c/Windows/System32')
    })

    it('should not affect normal POSIX absolute paths', () => {
      const input = '/usr/local/bin/'
      const result = formatPath(input, {
        compat: 'posix',
        saveDirectoryMark: true,
      })
      expect.soft(result).toBe('/usr/local/bin/')
    })
  })

  describe('saveDirectoryMark: boolean', () => {
    it('should keep trailing slash if input had one', () => {
      expect.soft(formatPath('dist/', { saveDirectoryMark: true })).toBe('dist/')
      expect.soft(formatPath('dist\\', { saveDirectoryMark: true })).toBe('dist/')
    })

    it('should remove trailing slash if saveDirectoryMark is false', () => {
      expect.soft(formatPath('dist/', { saveDirectoryMark: false })).toBe('dist')
    })

    it('should not add trailing slash if input did not have one', () => {
      expect.soft(formatPath('src/file.ts', { saveDirectoryMark: true })).toBe('src/file.ts')
    })

    it('should handle root-level directory marks', () => {
      expect.soft(formatPath('/', { saveDirectoryMark: true })).toBe('/')
      expect.soft(formatPath('C:\\', { saveDirectoryMark: true, compat: 'portable' })).toBe('C:/')
    })
  })

  describe('Cross-OS / Edge cases', () => {
    it('should handle Windows UNC paths (network shares)', () => {
      const input = '\\\\server\\share'
      const result = formatPath(input, { compat: 'portable' })
      expect.soft(result).toBe('//server/share')
    })

    it('should resolve different drives on Windows (if mocked)', () => {
      if (path.sep === path.win32.sep) {
        const input = 'D:/Data'
        const result = formatPath(input, {
          cwd: 'C:/Projects',
          type: 'relative',
        })
        expect.soft(result).toBe('D:/Data')
      }
    })

    it('should handle multiple slashes correctly', () => {
      const input = 'folder///subfolder//'
      const result = formatPath(input, { saveDirectoryMark: true })
      expect.soft(result).toBe('folder/subfolder/')
    })
  })

  describe('URL / Protocol handling', () => {
    it('should handle file:// protocol on POSIX', () => {
      const input = 'file:///root/project/src/index.ts'
      const result = formatPath(input, {
        type: 'relative',
        cwd: '/root/project',
      })

      expect.soft(result).toBe('src/index.ts')
    })

    it('should handle file:/// with Windows drive letters', () => {
      const input = 'file:///C:/Users/Admin/main.js'
      const result = formatPath(input, { compat: 'portable' })

      expect.soft(result).toBe('C:/Users/Admin/main.js')
    })

    it('should handle encoded characters in URLs (like spaces)', () => {
      expect.soft(formatPath('file:///root/path%20with%20spaces/file.txt')).toBe('/root/path with spaces/file.txt')
      expect.soft(formatPath('file:///C:/My%20Projects/app/index.ts')).toBe('C:/My Projects/app/index.ts')
    })

    it('should transform file URL to strict POSIX', () => {
      const input = 'file:///D:/Work/script.ts'
      const result = formatPath(input, { compat: 'posix' })

      // file:///D:/ -> D:/ -> /d/
      expect.soft(result).toBe('/d/Work/script.ts')
    })

    it('should keep leading slash for POSIX absolute paths', () => {
      expect.soft(formatPath('file:///etc/hosts')).toBe('/etc/hosts')
    })

    it('should remove leading slash for Windows drive letters', () => {
      expect.soft(formatPath('file:///C:/Windows', { compat: 'portable' })).toBe('C:/Windows')
    })

    it('should handle non-standard file:// (two slashes) for relative-ish paths', () => {
      expect.soft(formatPath('file://my-folder/file.txt')).toBe('my-folder/file.txt')
    })
  })

  describe('URL Instance handling', () => {
    it('should handle URL instance for POSIX paths', () => {
      const input = new URL('file:///root/project/src/index.ts')
      const result = formatPath(input, {
        type: 'relative',
        cwd: '/root/project',
      })

      expect.soft(result).toBe('src/index.ts')
    })

    it('should handle URL instance with Windows drive letters', () => {
      const input = new URL('file:///C:/Users/Admin/main.js')
      const result = formatPath(input, { compat: 'portable' })

      expect.soft(result).toBe('C:/Users/Admin/main.js')
    })

    it('should handle URL instances with special characters', () => {
      // URL автоматически кодирует пробелы в %20, formatPath должен их вернуть
      const input = new URL('file:///root/path with spaces/file.txt')

      expect.soft(formatPath(input)).toBe('/root/path with spaces/file.txt')
    })

    it('should handle URL with non-ascii characters', () => {
      const input = new URL('file:///root/проект/index.ts')

      expect.soft(formatPath(input)).toBe('/root/проект/index.ts')
    })

    it('should handle URL objects in relative mode with different CWD', () => {
      const input = new URL('file:///home/user/app/src/utils.ts')
      const result = formatPath(input, {
        type: 'relative',
        cwd: '/home/user/app',
        compat: 'portable',
      })

      expect.soft(result).toBe('src/utils.ts')
    })

    it('should handle URL instances for directories with marks', () => {
      // Предполагаем, что markAsDirectory добавляет слеш в конце
      const input = new URL('file:///root/project/dist/')
      const result = formatPath(input, { saveDirectoryMark: true })

      // pathe.normalize обычно убирает trailing slash,
      // если только логика directory-mark его не восстанавливает
      expect.soft(result.endsWith('/')).toBe(true)
    })
  })

  describe('URL Instance handling', () => {
    it('should handle URL instance for POSIX paths', () => {
      const input = new URL('file:///root/project/src/index.ts')
      const result = formatPath(input, {
        type: 'relative',
        cwd: '/root/project',
      })

      expect.soft(result).toBe('src/index.ts')
    })

    it('should handle URL instance with Windows drive letters', () => {
      const input = new URL('file:///C:/Users/Admin/main.js')
      const result = formatPath(input, { compat: 'portable' })

      // fileURLToPath корректно уберет ведущий слеш перед C:
      expect.soft(result).toBe('C:/Users/Admin/main.js')
    })

    it('should handle URL instances with special characters', () => {
      // URL автоматически кодирует пробелы в %20, formatPath должен их вернуть в читаемый вид
      const input = new URL('file:///root/path with spaces/file.txt')

      expect.soft(formatPath(input)).toBe('/root/path with spaces/file.txt')
    })

    it('should handle URL with non-ascii characters', () => {
      const input = new URL('file:///root/проект/index.ts')

      expect.soft(formatPath(input)).toBe('/root/проект/index.ts')
    })

    it('should handle URL objects in relative mode with different CWD', () => {
      const input = new URL('file:///home/user/app/src/utils.ts')
      const result = formatPath(input, {
        type: 'relative',
        cwd: '/home/user/app',
        compat: 'portable',
      })

      expect.soft(result).toBe('src/utils.ts')
    })

    it('should handle complex relative paths from URL base', () => {
      const baseUrl = new URL('file:///home/user/app/')
      const input = new URL('src/utils.ts', baseUrl) // file:///home/user/app/src/utils.ts

      const result = formatPath(input, {
        type: 'relative',
        cwd: '/home/user/app',
        compat: 'portable',
      })

      expect.soft(result).toBe('src/utils.ts')
    })

    it('should preserve directory mark from URL instance', () => {
      const input = new URL('file:///root/project/dist/')
      const result = formatPath(input, { saveDirectoryMark: true })

      expect.soft(result.endsWith('/')).toBe(true)
    })
  })
}
