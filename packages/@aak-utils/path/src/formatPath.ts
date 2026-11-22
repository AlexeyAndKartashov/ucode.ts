/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from '@aak-core/types'
import { assertNever } from '@aak-core/_'
import path from 'node:path'
import pathe from 'pathe'
import { isMarkedAsDirectory, markAsDirectory, removeDirectoryMark } from './directory-mark.ts'

export interface IFormatPathOpts {
  /** @default 'asis' */
  type?: Maybe<'asis' | 'relative' | 'absolute'>
  /** @default 'portable' */
  compat?: Maybe<'portable' | 'system' | 'posix'>
  /** @default true */
  saveDirectoryMark?: Maybe<boolean>
  /** @default process.cwd() */
  cwd?: Maybe<string>
}

const WINDOWS_ROOT_RE = /^[a-zA-Z]:/

export function formatPath(entry: string | URL, opts?: IFormatPathOpts): string {
  const CWD = process.cwd()

  const type = opts?.type ?? 'asis'
  const compat = opts?.compat ?? 'portable'
  const saveDirectoryMark = opts?.saveDirectoryMark ?? true
  const cwd = opts?.cwd ?? CWD

  const formatCwd = cwd !== CWD ? pathe.resolve(pathe.normalize(CWD), cwd) : cwd

  let retVal = normalizeFileUrl(entry)

  const wasMarkedAsDir = saveDirectoryMark && isMarkedAsDirectory(retVal)

  switch (type) {
    case 'asis':
      retVal = pathe.normalize(retVal)
      break
    case 'absolute':
      retVal = pathe.resolve(formatCwd, retVal)
      break
    case 'relative':
      retVal = pathe.relative(formatCwd, pathe.resolve(formatCwd, retVal))
      retVal = retVal === '' ? '.' : retVal
      break
    default:
      assertNever(type)
  }

  switch (compat) {
    case 'system':
      retVal = path.normalize(retVal)
      if (wasMarkedAsDir) {
        retVal = markAsDirectory(retVal, path.sep)
      }
      break
    case 'portable':
      retVal = pathe.normalize(retVal)
      if (wasMarkedAsDir) {
        retVal = markAsDirectory(retVal)
      }
      break
    case 'posix':
      if (WINDOWS_ROOT_RE.test(retVal)) {
        // fix windows-style `D:/` to `/d/`
        retVal = pathe.posix.sep + retVal.substring(0, 1).toLowerCase() + retVal.substring(2)
      }

      if (wasMarkedAsDir) {
        retVal = markAsDirectory(retVal)
      }
      break
    default:
      assertNever(compat)
  }

  if (!saveDirectoryMark) {
    retVal = removeDirectoryMark(retVal)
  }

  return retVal
}

const WINDOWS_FILE_URL_RE = /^\/[a-zA-Z]:/
const FILE_PREFIX = 'file://'
const FILE_PREFIX_LEN = FILE_PREFIX.length

export function normalizeFileUrl(entry: URL | string): string {
  let retVal = entry instanceof URL ? entry.href : entry

  if (retVal.startsWith(FILE_PREFIX)) {
    retVal = retVal.slice(FILE_PREFIX_LEN)
    retVal = decodeURIComponent(retVal)

    // '/C:/...' -> 'C:/...'
    return WINDOWS_FILE_URL_RE.test(retVal) ? retVal.slice(1) : retVal
  }

  return retVal
}
