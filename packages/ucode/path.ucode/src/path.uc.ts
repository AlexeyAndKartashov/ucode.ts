/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { getcwd } from 'fs'
import { endsWith, isEmpty, startsWith } from 'loudash.ucode'

export function isAbsolute(p: string): boolean {
  return startsWith(p, '/')
}

export function isRelative(p: string): boolean {
  return !isAbsolute(p)
}

export function normalize(p: string): string {
  if (isEmpty(p)) return '.'

  const isAbs = isAbsolute(p)
  const parts = split(p, '/')
  const stack: string[] = []

  for (const part of parts) {
    if (part === '' || part === '.') continue
    if (part === '..') {
      if (length(stack) > 0 && stack[length(stack) - 1] !== '..') {
        pop(stack)
      } else if (!isAbs) {
        push(stack, '..')
      }
    } else {
      push(stack, part)
    }
  }

  const res = join('/', stack)
  return (
    isAbs ? '/' + res
    : res === '' ? '.'
    : res
  )
}

export function resolve(...args: string[]): string {
  let resolvedPath = ''
  let resolvedAbsolute = false

  for (let i = length(args) - 1; i >= 0 && !resolvedAbsolute; i--) {
    const p = args[i]
    if (!p || p === '') continue
    resolvedPath = p + '/' + resolvedPath
    resolvedAbsolute = startsWith(p, '/')
  }

  if (!resolvedAbsolute) {
    resolvedPath = getcwd() + '/' + resolvedPath
  }

  return normalize(resolvedPath)
}

export function relative(from: string, to: string): string {
  const fromAbs = resolve(from)
  const toAbs = resolve(to)

  if (fromAbs === toAbs) return ''

  const fromParts = filter(split(fromAbs, '/'), (s) => s !== '')
  const toParts = filter(split(toAbs, '/'), (s) => s !== '')

  const lengthFrom = length(fromParts)
  const lengthTo = length(toParts)
  const commonLength = lengthFrom < lengthTo ? lengthFrom : lengthTo
  let samePartsLength = 0

  while (samePartsLength < commonLength && fromParts[samePartsLength] === toParts[samePartsLength]) {
    samePartsLength++
  }

  const upCount = lengthFrom - samePartsLength
  const resultParts: string[] = []

  for (let i = 0; i < upCount; i++) {
    push(resultParts, '..')
  }

  for (let i = samePartsLength; i < lengthTo; i++) {
    push(resultParts, toParts[i])
  }

  return join('/', resultParts)
}

function pathJoin(...args: string[]): string {
  return normalize(
    join(
      '/',
      filter(args, (s) => !!s),
    ),
  )
}

export { pathJoin as join }

export function basename(p: string, ext?: string | null): string {
  const normalized = normalize(p)
  const parts = split(normalized, '/')
  let base = pop(parts) || ''

  if (ext && endsWith(base, ext)) {
    base = substr(base, 0, -length(ext))
  }
  return base
}

export function extname(p: string): string {
  if (isEmpty(p)) return ''

  const base = basename(p)
  if (base === '..' || base === '.') return ''

  const dotIndex = rindex(base, '.')
  if (dotIndex <= 0) return ''

  return substr(base, dotIndex)
}
