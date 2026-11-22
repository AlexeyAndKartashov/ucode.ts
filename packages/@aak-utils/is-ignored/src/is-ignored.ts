/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe, MaybeArray } from '@aak-core/types'
import { isNonNullable } from '@aak-core/_'
import { isNodeError } from '@aak-utils/node'
import { formatPath } from '@aak-utils/path'
import createIgnore, { type Ignore } from 'ignore'
import { readFile } from 'node:fs/promises'
import { dirname } from 'node:path'

type File = URL | string

export type IsIgnoredFn = (file: File) => ReturnType<Ignore['checkIgnore']>

export type IgnoreRule = {
  file?: Maybe<string>
  patterns: MaybeArray<string>
}

export async function createIsIgnored(
  data: {
    patterns?: MaybeArray<Maybe<string>>
    files?: MaybeArray<Maybe<File>>
  } = {},
): Promise<(file: File) => boolean> {
  const patterns = [data.patterns].flat().filter(isNonNullable)
  const files = [data.files].flat().filter(isNonNullable)

  const rules: IgnoreRule[] = [
    ...(await Promise.all(files.map(readIgnoreFile))).filter(isNonNullable),
    // patterns should be at the end to be able to forcefully add a file to the result:
    // .gitignore content: `dist`
    // $ search-tool ... --ignore-file=.gitignore --ignore=!dist/main.js
    { patterns },
  ]

  const isIgnoredFns = rules.map(createIsIgnoredFn)

  return function isIgnored(file: File) {
    let result = false

    for (const isIgnoredFn of isIgnoredFns) {
      const { ignored, unignored } = isIgnoredFn(file)

      if (unignored) {
        result = false
      } else if (ignored) {
        result = true
      }
    }

    return result
  }
}

export function createIsIgnoredFn(rule: IgnoreRule): IsIgnoredFn {
  const { file: ignoreFile, patterns: ignorePatterns } = rule
  const ignore = createIgnore({ allowRelativePaths: true }).add(ignorePatterns)
  const cwd = ignoreFile ? dirname(ignoreFile) : null

  return (file: File) =>
    ignore.checkIgnore(
      formatPath(file, {
        cwd,
        type: 'relative',
        compat: 'portable',
      }),
    )
}

export async function readIgnoreFile(file: File): Promise<Maybe<IgnoreRule>> {
  const filePath = formatPath(file, {
    type: 'absolute',
    compat: 'portable',
  })

  try {
    const patterns = await readFile(filePath, 'utf8')
    if (!patterns) return null

    return {
      file: filePath,
      patterns,
    }
  } catch (err) {
    if (!isNodeError(err) || err.code !== 'ENOENT') {
      throw err
    }

    throw new Error(`Unable to read '${file}': ${(err as Error).message}`, { cause: err })
  }
}
