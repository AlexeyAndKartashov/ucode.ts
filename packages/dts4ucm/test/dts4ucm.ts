#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from 'tsutils'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { basename, isAbsolute, join, relative, resolve } from 'pathe'
import { keys, pick } from 'remeda'
import yparser from 'yargs-parser'
import { searchFiles, parseArgv as searchFilesParseArgv } from './searchFiles.ts'
import { FilesCache } from './utils/FilesCache.ts'
import { findCacheFileByName, findCacheFileByPath } from './utils/findCacheFile.ts'
import { fsExists } from './utils/fsExists.ts'
import { isNonNullable } from './utils/isNonNullable.ts'
import { mkdirp } from './utils/mkdirp.ts'

interface IOptions {
  verbose: boolean

  listFilesOnly: boolean
  listFilesTarget: boolean
  listFilesAbsolute: boolean
  listFilesAffected: boolean
  print0: boolean

  baseDir: Maybe<string[]>
  withIndex: false
  write: boolean
  outDir: Maybe<string>

  cache: boolean
  cacheFilename: Maybe<string>
  cacheFilepath: Maybe<string>
  cacheStrategy: Maybe<'metadata' | 'content'>
}

function parseArgv(argv: string[]): IOptions {
  const { _, ...parsed } = yparser(argv, {
    boolean: [
      'verbose',
      'with-index',
      'write',
      'list-files-only',
      'list-files-absolute',
      'list-files-target',
      'list-files-affected',
      'print0',
      'cache',
    ],
    string: ['out-dir', 'cache-filename', 'cache-filepath', 'cache-strategy'],
    array: ['base-dir'],
    alias: { verbose: 'v' },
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

  const defaults: IOptions = {
    verbose: false,
    listFilesOnly: false,
    listFilesAbsolute: false,
    listFilesTarget: false,
    listFilesAffected: false,
    print0: false,

    baseDir: null,
    withIndex: false,
    write: false,
    outDir: null,

    cache: false,
    cacheFilename: null,
    cacheFilepath: null,
    cacheStrategy: null,
  }

  const opts: IOptions = {
    ...defaults,
    ...parsed,
  }

  return pick(opts, keys(defaults)) as IOptions
}

function getOptsErrorMessage(opts: IOptions): Maybe<string> {
  const optsMap: Record<keyof IOptions, string> = {
    verbose: '--verbose',
    listFilesOnly: '--list-files-only',
    listFilesAbsolute: '--list-files-absolute',
    listFilesTarget: '--list-files-target',
    listFilesAffected: '--list-files-affected',
    print0: '--print0',

    baseDir: '--base-dir',
    withIndex: '--with-index',
    write: '--write',
    outDir: '--out-dir',

    cache: '--cache',
    cacheFilename: '--cache-filename',
    cacheFilepath: '--cache-filepath',
    cacheStrategy: '--cache-strategy',
  }

  if (!opts.baseDir?.length) {
    return '`--base-dir` is required'
  }

  if (opts.write) {
    const unsupported: (keyof IOptions)[] = [
      'outDir',
      // 'listFilesOnly',
    ]

    const unsupportedOpt = unsupported.filter((o) => !!opts[o])[0]
    if (unsupportedOpt) {
      return `\`${optsMap[unsupportedOpt]}\` can't be used with \`--write\``
    }
  }
  if (opts.cacheFilename && opts.cacheFilepath) {
    return 'Only one of `--cache-filename` or `--cache-filepath` should be specified'
  }
  if (opts.cacheStrategy) {
    if (!['metadata', 'content'].includes(opts.cacheStrategy)) {
      return '`--cache-strategy` should be one of `content` (default) or `metadata`'
    }
    if (!opts.cache) {
      return '`--cache-strategy` only allowed with `--cache`'
    }
  }

  if (opts.print0) {
    if (!opts.listFilesOnly) {
      return '`--print0` only allowed with `--list-files-only`'
    }
    if (opts.verbose) {
      return "`--print0` can't be used with `--verbose`"
    }
  }

  return null
}

const DTS_EXT = '.d.ts'
const CWD = process.cwd()

async function main() {
  const argv = process.argv.slice(2)
  const searchFilesOpts = searchFilesParseArgv(argv)
  const opts = parseArgv(argv)

  let errorMessage = !searchFilesOpts.patterns.length ? 'arguments required' : null

  errorMessage ??= getOptsErrorMessage(opts)

  const baseDirs = []

  if (!errorMessage) {
    for await (const baseDir of searchFiles(
      { patterns: opts.baseDir ?? [] },
      {
        onlyFiles: false,
        absolute: true,
        onlyDirectories: true,
        markDirectories: false,
      },
    )) {
      baseDirs.push(baseDir)
    }

    errorMessage = !baseDirs.length ? 'base dirs not found' : null
  }

  if (errorMessage) {
    console.error(errorMessage)
    process.exit(1)
  }

  const outDir = opts.outDir && !isAbsolute(opts.outDir) ? resolve(opts.outDir) : opts.outDir

  let cache: Maybe<FilesCache> = null
  if (opts.cache || opts.cacheFilename || opts.cacheFilepath) {
    const cacheFilepath =
      opts.cacheFilepath ? findCacheFileByPath(opts.cacheFilepath) : findCacheFileByName(opts.cacheFilename ?? 'dts4ucm')

    const _cache = new FilesCache(cacheFilepath, opts.cacheStrategy ?? 'content')

    if (opts.cache) {
      cache = _cache
    } else {
      // drop cache
      _cache.deleteCacheFile()
    }
  }

  let isFirstLoggedItem = true
  let hasFiles = false
  const filesByBaseDir: Record<string, string[]> = {}

  for await (const sourceFile of searchFiles(searchFilesOpts)) {
    hasFiles = true
    const sourceBaseName = basename(sourceFile, DTS_EXT)
    const isDts = sourceBaseName !== basename(sourceFile)

    let isProcessNeeded = false
    let skipReason = ''

    let baseDir: Maybe<string> = null
    let moduleName: Maybe<string> = null
    let targetFile: Maybe<string> = null

    if (!isDts) {
      skipReason = '(skip: source file is not `.d.ts`)'
    } else {
      baseDir = searchModuleBaseDir(sourceFile, baseDirs)

      if (!baseDir) {
        skipReason = `(skip: module base dir not found)`
      } else {
        const isSourceFileHasChanges = cache ? cache.isEntryHasChanges(sourceFile) : true

        moduleName = getUcodeModuleName(sourceFile, baseDir)

        if (opts.write) {
          targetFile = sourceFile

          if (isSourceFileHasChanges) {
            isProcessNeeded = true
          }
        } else if (outDir) {
          const sourceDirname = relative(baseDir, dirname(sourceFile))
          const targetDirname = join(outDir, sourceDirname)
          targetFile = resolve(join(targetDirname, sourceBaseName + DTS_EXT))
          // targetFile = join(outDir, `${moduleName}${DTS_EXT}`)

          const isTargetFileExists = await fsExists(targetFile)
          if (!isTargetFileExists) {
            isProcessNeeded = true
          } else if (isSourceFileHasChanges) {
            if (targetFile !== sourceFile) {
              isProcessNeeded = true
            } else {
              skipReason = '(skip: target file points to source file without `--write`)'
            }
          }
        } else if (isSourceFileHasChanges) {
          // to stdout
          isProcessNeeded = true
        }
      }
    }

    if (targetFile && baseDir) {
      filesByBaseDir[baseDir] ??= []
      filesByBaseDir[baseDir]?.push(targetFile)
    }

    const filePrintName = getFilePrintName(opts.listFilesTarget ? targetFile : sourceFile, opts)

    if (opts.listFilesOnly) {
      if ((!opts.listFilesAffected || isProcessNeeded) && filePrintName) {
        if (opts.print0) {
          if (!isFirstLoggedItem) {
            process.stdout.write('\0')
          }

          process.stdout.write(filePrintName)
        } else {
          process.stdout.write(filePrintName)

          if (opts.verbose) {
            if (skipReason) {
              process.stdout.write(` ${skipReason}`)
            } else if (!isProcessNeeded) {
              process.stdout.write(` (cached)`)
            }
          }

          process.stdout.write('\n')
        }

        isFirstLoggedItem = false
      }

      if (isProcessNeeded) {
        // after `cache.isEntryHasChanges()` entry was cached,
        // but `--list-files-only` shouldn't have side effects for subsequent call.
        // that why entry need remove from cache
        cache?.removeEntry(sourceFile)
      }
    } else {
      const logFilenameRow: string[] = []

      if ((!opts.listFilesAffected || isProcessNeeded) && filePrintName) {
        logFilenameRow.push(filePrintName)

        if (opts.verbose) {
          if (skipReason) {
            logFilenameRow.push(skipReason)
          } else if (!isProcessNeeded) {
            logFilenameRow.push(`(cached)`)
          }
        }
      }

      const tStart = performance.now()
      let stdoutContent = ''
      let isChanged = false

      try {
        if (isProcessNeeded && moduleName) {
          const content = await readFile(sourceFile, 'utf8')
          const newContent = processFile(moduleName, content, outDir ? sourceFile : null)

          isChanged = newContent !== content

          if (targetFile) {
            if (isChanged) {
              await mkdirp(dirname(targetFile))
              await writeFile(targetFile, newContent)

              cache?.updateEntry(sourceFile)
            }
          } else {
            stdoutContent = newContent
          }
        }
      } catch (err) {
        // if process fail
        cache?.removeEntry(sourceFile)

        throw err
      } finally {
        if (logFilenameRow.length) {
          const tEnd = performance.now()
          const processTime = Math.round(tEnd - tStart)

          if (isProcessNeeded && opts.verbose) {
            logFilenameRow.push(`${processTime}ms`)
            !isChanged && logFilenameRow.push('(unchanged)')
          }

          process.stdout.write(logFilenameRow.join(' '))
          process.stdout.write('\n')
          if (stdoutContent) {
            process.stdout.write(stdoutContent)
            process.stdout.write('\n')
          }

          isFirstLoggedItem = false
        }
      }
    }
  }

  cache?.reconcile()

  if (!hasFiles) {
    if (opts.verbose) {
      console.warn('No files')
    }

    return
  }

  /* index.d.ts */

  if (!opts.withIndex) return

  const filesByIndexDts: Record<string, string[]> = {}

  Object.entries(filesByBaseDir).forEach(([baseDir, targetFiles]) => {
    const indexDts = join(outDir ?? baseDir, `index${DTS_EXT}`)
    filesByIndexDts[indexDts] ??= []
    filesByIndexDts[indexDts].push(...targetFiles)
  })

  if (opts.listFilesOnly) {
    if (opts.listFilesTarget) {
      Object.keys(filesByIndexDts).forEach((indexDts) => {
        const filePrintName = getFilePrintName(indexDts, opts)

        if (opts.print0) {
          if (!isFirstLoggedItem) {
            process.stdout.write('\0')
          }

          process.stdout.write(filePrintName)
        } else {
          process.stdout.write(filePrintName)
          process.stdout.write('\n')
        }

        isFirstLoggedItem = false
      })
    }

    return
  }

  await Promise.all(
    Object.entries(filesByIndexDts).map(async ([indexDts, targetFiles]) => {
      const filePrintName = getFilePrintName(indexDts, opts)

      const logFilenameRow: string[] = []
      if (filePrintName) {
        logFilenameRow.push(filePrintName)
      }

      const tStart = performance.now()
      let isChanged = false

      try {
        await mkdirp(dirname(indexDts))
        const content = (await fsExists(indexDts)) ? await readFile(indexDts, 'utf8') : null
        const newContent = targetFiles
          .filter((f, idx, arr) => idx === arr.indexOf(f))
          .sort((a, b) => a.localeCompare(b))
          .map((targetFile) => `/// <reference path="${relative(dirname(indexDts), targetFile)}" />`)
          .concat('')
          .join('\n')

        isChanged = newContent !== content
        if (isChanged) {
          await mkdirp(dirname(indexDts))
          await writeFile(indexDts, newContent)
        }
      } finally {
        const tEnd = performance.now()
        const processTime = Math.round(tEnd - tStart)

        if (opts.verbose) {
          logFilenameRow.push(`${processTime}ms`)
          !isChanged && logFilenameRow.push('(unchanged)')
        }

        process.stdout.write(logFilenameRow.join(' '))
        process.stdout.write('\n')
      }
    }),
  )
}

function getFilePrintName(filePath: string, opts: Pick<IOptions, 'listFilesAbsolute'>): string
function getFilePrintName(filePath: Maybe<string>, opts: Pick<IOptions, 'listFilesAbsolute'>): Maybe<string>
function getFilePrintName(filePath: string | null, opts: Pick<IOptions, 'listFilesAbsolute'>): string | null {
  return filePath && !opts.listFilesAbsolute ? relative(CWD, filePath) : filePath
}

function isSubDirectory(parent: string, child: string): boolean {
  const relativePath = relative(parent, child)
  return !!relativePath && !relativePath.startsWith('..') && !isAbsolute(relativePath)
}

function searchModuleBaseDir(filePath: string, baseDirs: Maybe<string[]>): Maybe<string> {
  const filePathAbsolute = isAbsolute(filePath) ? filePath : resolve(CWD, filePath)
  const baseDirsAbsolute = (baseDirs ?? []).map((dir) => (isAbsolute(dir) ? dir : resolve(CWD, dir)))

  const baseDir = baseDirsAbsolute.filter((dir) => isSubDirectory(dir, filePathAbsolute))[0] ?? null
  return baseDir
}

function getUcodeModuleName(filePath: string, baseDir: string): string {
  let moduleName = relative(baseDir, filePath).replaceAll('/', '.')
  moduleName = basename(moduleName, DTS_EXT)

  return moduleName
}

const declareStmtRE = /\bdeclare\b\s*/g

function processFile(moduleName: string, content: string, filePath?: Maybe<string>): string {
  const declareModuleRE = new RegExp(`^\\s*declare\\s+module\\s+(['"])${moduleName}\\1`, 'g')

  const isAlreadyModuleNameDeclared = content.split('\n').some((line) => declareModuleRE.test(line))

  if (isAlreadyModuleNameDeclared) {
    return content
  }

  return [
    '/*****************************************************/',
    '/* this is a generated file, do not edit it directly */',
    '/*****************************************************/',
    filePath ? `// ${relative(CWD, filePath)}` : null,
    '',
    `declare module '${moduleName}' {`,
    content
      .replaceAll(declareStmtRE, '')
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n'),
    '}',
    '',
  ]
    .filter(isNonNullable)
    .join('\n')
}

await main()
