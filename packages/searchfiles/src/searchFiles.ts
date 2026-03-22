import { lstat } from 'node:fs/promises'
import fastGlob, { type Options as FastGlobOptions } from 'fast-glob'
import { normalize, resolve, relative } from 'pathe'
import { isNodeError } from '@aak-core/utils-node'
import { createIsIgnored } from './createIsIgnored.ts'
import { pMapIterable, pMapSkip } from 'p-map'
import os from 'node:os'

export interface FsSearchOptions {
  patterns: string[]
  ignore?: string[]
  ignoreFiles?: Array<string | URL>
  concurrency?: number
  printAbsolute?: boolean
}

export async function* fsSearch(opts: FsSearchOptions, globOpts?: FastGlobOptions): AsyncGenerator<string, void, unknown> {
  const seen = new Set()
  const cwd = process.cwd()

  const { patterns: rawPatterns, ignore = [], ignoreFiles = [], printAbsolute = false, concurrency = os.cpus().length } = opts

  const patterns: string[] = []

  rawPatterns.forEach((pattern) => {
    if (pattern[0] === '!') {
      ignore.unshift(pattern.slice(1))
    } else {
      patterns.push(pattern)
    }
  })

  const isIgnored = await createIsIgnored({
    patterns: ignore,
    files: ignoreFiles,
  })

  const globOptions: FastGlobOptions = {
    cwd,
    dot: true,
    followSymbolicLinks: false,
    // onlyFiles: true,
    concurrency,
    markDirectories: true,
    ...globOpts,
  }

  for await (const files of pMapIterable(
    patterns,
    async (pattern) => {
      let result: string[] = []
      const absolutePath = resolve(pattern)

      try {
        const stat = await lstat(absolutePath)
        if (stat.isSymbolicLink()) {
          // if (verbose) {
          //   console.warn(`Explicitly specified pattern "${glob}" is a symbolic link.`)
          // }
        } else if (stat.isFile()) {
          result = await fastGlob(escapePathForGlob(normalize(pattern)), globOptions)
        } else if (stat.isDirectory()) {
          /*
          1. Remove trailing `/`, `fast-glob` can't find files for `src//*.js` pattern
          2. Cleanup dirname, when glob `src/../*.js` pattern with `fast-glob`,
            it returns files like 'src/../index.js'
          */
          const relativePath = relative(cwd, absolutePath) || '.'
          const prefix = escapePathForGlob(normalize(relativePath))
          result = await fastGlob(`${prefix}/**/*`, globOptions)
        }
      } catch (err) {
        if (!isNodeError(err) || err.code !== 'ENOENT') {
          return pMapSkip
          // throw err
        }

        result = await fastGlob(normalize(pattern), globOptions)
      }

      return (
        result
          // .map((file) => resolve(file))
          .filter((filePath) => {
            if (seen.has(filePath)) {
              return false
            }

            seen.add(filePath)

            return !isIgnored(filePath)
          })
          .sort((a, b) => a.localeCompare(b))
      )
    },
    { concurrency },
  )) {
    yield* printAbsolute ? files.map((file) => resolve(file)) : files
  }

  // for (const pattern of patterns) {
  //   let result: string[] = []
  //   const absolutePath = resolve(pattern)

  //   try {
  //     const stat = await lstat(absolutePath)
  //     if (stat.isSymbolicLink()) {
  //       // if (verbose) {
  //       //   console.warn(`Explicitly specified pattern "${glob}" is a symbolic link.`)
  //       // }
  //     } else if (stat.isFile()) {
  //       result = await fastGlob(escapePathForGlob(normalize(pattern)), globOptions)
  //     } else if (stat.isDirectory()) {
  //       /*
  //       1. Remove trailing `/`, `fast-glob` can't find files for `src//*.js` pattern
  //       2. Cleanup dirname, when glob `src/../*.js` pattern with `fast-glob`,
  //         it returns files like 'src/../index.js'
  //       */
  //       const relativePath = relative(cwd, absolutePath) || '.'
  //       const prefix = escapePathForGlob(normalize(relativePath))
  //       result = await fastGlob(`${prefix}/**/*`, globOptions)
  //     }
  //   } catch (err) {
  //     if (!isNodeError(err) || err.code !== 'ENOENT') {
  //       throw err
  //     }

  //     result = await fastGlob(normalize(pattern), globOptions)
  //   }

  //   yield* result
  //     // .map((file) => resolve(file))
  //     .filter((filePath) => {
  //       if (seen.has(filePath)) {
  //         return false
  //       }

  //       seen.add(filePath)

  //       return !isIgnored(filePath)
  //     })
  //     .sort((a, b) => a.localeCompare(b))
  // }
}

/**
 * This function should be replaced with `fastGlob.escapePath` when these issues are fixed:
 * - https://github.com/mrmlnc/fast-glob/issues/261
 * - https://github.com/mrmlnc/fast-glob/issues/262
 * @param {string} path
 */
function escapePathForGlob(path: string): string {
  return fastGlob
    .escapePath(
      path.replaceAll('\\', '\0'), // Workaround for fast-glob#262 (part 1)
    )
    .replaceAll(String.raw`\!`, '@(!)') // Workaround for fast-glob#261
    .replaceAll('\0', String.raw`@(\\)`) // Workaround for fast-glob#262 (part 2)
}
