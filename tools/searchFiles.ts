#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

import { lstat } from 'node:fs/promises'
import fastGlob, { type Options as FastGlobOptions } from 'fast-glob'
import { normalize, resolve, relative } from 'pathe'
import yparser from 'yargs-parser'
import { isNodeErrorInstance } from './utils/isNodeErrorInstance.ts'
import { createIsIgnored } from './utils/createIsIgnored.ts'
import { keys, pick } from 'remeda'

if (import.meta.main) {
  const opts = parseArgv(process.argv.slice(2))

  let isFirstLoggedItem = true

  for await (const file of searchFiles(opts)) {
    if (opts.print0) {
      !isFirstLoggedItem && process.stdout.write('\0')
      process.stdout.write(file)

      isFirstLoggedItem = false
    } else {
      console.log(file)
    }
  }
}

export interface IOptions {
  patterns: string[]
  ignore?: string[]
  ignoreFile?: Array<string | URL>
}

export interface ICliOptions extends IOptions {
  print0: boolean
}

export function parseArgv(argv: string[]): ICliOptions {
  const { _: patterns, ...parsed } = yparser(argv, {
    array: ['ignore', 'ignore-file'],
    boolean: ['print0'],
    configuration: {
      'short-option-groups': true,
      'camel-case-expansion': true,
      'dot-notation': false,
      'parse-numbers': true,
      'parse-positional-numbers': true,
      'boolean-negation': true,
      'combine-arrays': false,
      'duplicate-arguments-array': true,
      'flatten-duplicate-arrays': true,
      'greedy-arrays': false, // true,
      'nargs-eats-options': false,
      'negation-prefix': 'no-',
      'populate--': false,
      'set-placeholder-key': false,
      'halt-at-non-option': false,
      'strip-aliased': true, // false,
      'strip-dashed': true, // false,
      'unknown-options-as-args': false,
    },
  })

  const defaults: ICliOptions = {
    patterns: [],
    ignore: [],
    ignoreFile: [],
    print0: false,
  }

  const opts: ICliOptions = {
    ...defaults,
    ...parsed,
  }

  patterns.forEach((p) => {
    const pattern = String(p)

    if (pattern[0] === '!') {
      opts.ignore ??= []
      opts.ignore.unshift(pattern.slice(1))
    } else {
      opts.patterns.push(pattern)
    }
  })

  return pick(opts, keys(defaults)) as ICliOptions
}

export async function* searchFiles(opts: IOptions, globOpts?: FastGlobOptions): AsyncGenerator<string, void, unknown> {
  const seen = new Set()
  const cwd = process.cwd()

  const { patterns, ignore, ignoreFile } = opts

  const isIgnored = await createIsIgnored({ ignore, ignoreFile })

  const globOptions: FastGlobOptions = {
    dot: true,
    followSymbolicLinks: false,
    onlyFiles: true,
    ...globOpts,
  }

  for (const pattern of patterns) {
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
      if (!isNodeErrorInstance(err) || err.code !== 'ENOENT') {
        throw err
      }

      result = await fastGlob(normalize(pattern), globOptions)
    }

    yield* result
      .map((file) => resolve(file))
      .filter((filePath) => {
        if (seen.has(filePath)) {
          return false
        }

        seen.add(filePath)

        return !isIgnored(filePath)
      })
      .sort((a, b) => a.localeCompare(b))
  }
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
