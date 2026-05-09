import * as fs from 'fs'
import { isBoolean, isString } from 'ucode-loudash'
import { exec } from '../shell.uc.ts'

export function isExecutable(path: string): boolean {
  if (!isString(path) || !path) return false

  const resolvedPath = exec(['type', path], ({ code, stdout }) => {
    if (code !== 0) return false

    const matched = match(trim(stdout.read('all') ?? ''), /is (.+)$/)?.[1]

    switch (matched) {
      case 'a shell builtin':
        return true
      default:
        return isString(matched) ? matched : false
    }
  })

  if (isBoolean(resolvedPath)) return resolvedPath

  const s = fs.stat(resolvedPath)
  return s?.type === 'file' && !!fs.access(resolvedPath, 'x')
}
