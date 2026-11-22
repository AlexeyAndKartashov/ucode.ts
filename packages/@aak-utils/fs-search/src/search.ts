/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe, MaybeArray } from '@aak-core/types'
import { isNonNullable } from '@aak-core/_'
import { createIsIgnored } from '@aak-utils/is-ignored'
import { isNodeError } from '@aak-utils/node'
import { formatPath } from '@aak-utils/path'
import mergeStreams from '@sindresorhus/merge-streams'
import fasGlob, { type Options as FastGlobOptions } from 'fast-glob'
import { lstat } from 'node:fs/promises'
import os from 'node:os'
import { Readable } from 'node:stream'
import { normalize, resolve } from 'pathe'
import { isPlainObject } from 'remeda'

export type SearchOptions = {
  pattern: MaybeArray<string>
  ignore?: Maybe<MaybeArray<string>>
  ignoreFile?: Maybe<MaybeArray<string | URL>>
  concurrency?: Maybe<number>
  cwd?: Maybe<string>
}

export type { FastGlobOptions }

export async function* search(
  options: SearchOptions['pattern'] | SearchOptions,
  fastGlobOptions?: FastGlobOptions,
): AsyncGenerator<string, void, unknown> {
  const opts = isPlainObject(options) ? options : { pattern: options }

  const ignore = opts.ignore ?? []
  const ignoreFiles = opts.ignoreFile ?? []
  const concurrency = opts.concurrency ?? os.cpus().length
  const cwd = opts.cwd || process.cwd()

  const patterns: string[] = []
  const ignorePatterns: string[] = []

  ;[opts.pattern].flat().forEach((pattern) => {
    if (pattern.startsWith('!')) {
      ignorePatterns.push(pattern.slice(1))
    } else {
      patterns.push(pattern)
    }
  })

  ignorePatterns.push(...[ignore].flat().filter(isNonNullable))

  if (!patterns.length) return

  const globOpts: FastGlobOptions = {
    cwd,
    dot: true,
    concurrency,
    markDirectories: true,
    followSymbolicLinks: false,
    ...fastGlobOptions,
  }

  const streams = await Promise.all(
    patterns.map(async (pattern) => {
      const absolutePath = resolve(pattern)

      try {
        const stat = await lstat(absolutePath)
        if (stat.isSymbolicLink()) {
          throw new Error(`Explicitly specified pattern "${pattern}" is a symbolic link.`)
        } else if (stat.isFile()) {
          return fasGlob.globStream(escapePathForGlob(normalize(pattern)), globOpts)
        } else if (stat.isDirectory()) {
          /*
            1. Remove trailing `/`, `fast-glob` can't find files for `src//*.js` pattern
            2. Cleanup dirname, when glob `src/../*.js` pattern with `fast-glob`,
               it returns files like 'src/../index.js'
          */
          const prefix = escapePathForGlob(
            formatPath(absolutePath, {
              cwd,
              type: 'relative',
            }),
          )
          return fasGlob.globStream(`${prefix}/**/*`, globOpts)
        }
      } catch (err) {
        if (!isNodeError(err) || err.code !== 'ENOENT') {
          throw err
        }
      }

      return fasGlob.globStream(normalize(pattern), globOpts)
    }),
  )

  const stream = mergeStreams(streams.map((s) => Readable.from(s)))

  const seen = new Set<string>()
  const isIgnored = await createIsIgnored({
    patterns: ignorePatterns,
    files: ignoreFiles,
  })

  for await (const entry of stream) {
    if (seen.has(entry)) continue
    seen.add(entry)

    if (isIgnored(entry)) continue

    yield entry
  }

  stream.destroy()
}

/**
 * This function should be replaced with `fastGlob.escapePath` when these issues are fixed:
 * - https://github.com/mrmlnc/fast-glob/issues/261
 * - https://github.com/mrmlnc/fast-glob/issues/262
 * @param {string} path
 */
function escapePathForGlob(path: string): string {
  return fasGlob
    .escapePath(
      path.replaceAll('\\', '\0'), // Workaround for fast-glob#262 (part 1)
    )
    .replaceAll(String.raw`\!`, '@(!)') // Workaround for fast-glob#261
    .replaceAll('\0', String.raw`@(\\)`) // Workaround for fast-glob#262 (part 2)
}
