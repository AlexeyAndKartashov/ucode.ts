#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

import { readFile, writeFile } from 'node:fs/promises'
import * as babel from '@babel/core'
import * as prettier from 'prettier'
import { basename, extname, join, relative, resolve } from 'pathe'
import type { Maybe } from '~tsutils'
import yparser from 'yargs-parser'
import { keys, pick } from 'remeda'
import getStdin from 'get-stdin'
import { dirname } from 'node:path'
import { parseArgv as searchFilesParseArgv, searchFiles } from './searchFiles.ts'
import { FilesCache, type IEntryCacheExtraData } from './utils/FilesCache.ts'
import { findCacheFileByName, findCacheFileByPath } from './utils/findCacheFile.ts'
import { fsExists } from './utils/fsExists.ts'
import { mkdirp } from './utils/mkdirp.ts'

interface IOptions {
  verbose: boolean

  listFilesOnly: boolean
  listFilesTarget: boolean
  listFilesAbsolute: boolean
  listFilesAffected: boolean
  print0: boolean

  write: boolean
  outDir: Maybe<string>
  outFileExtension: Maybe<string>

  cache: boolean
  cacheFilename: Maybe<string>
  cacheFilepath: Maybe<string>
  cacheStrategy: Maybe<'metadata' | 'content'>
}

function parseArgv(argv: string[]): IOptions {
  const { _, ...parsed } = yparser(argv, {
    boolean: ['verbose', 'write', 'list-files-only', 'list-files-absolute', 'list-files-target', 'list-files-affected', 'print0', 'cache'],
    string: ['out-dir', 'out-file-extension', 'cache-filename', 'cache-filepath', 'cache-strategy'],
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

    write: false,
    outDir: null,
    outFileExtension: null,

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

function getOptsErrorMessage(opts: IOptions, { useStdin }: { useStdin: boolean }): Maybe<string> {
  const optsMap: Record<keyof IOptions, string> = {
    verbose: '--verbose',
    listFilesOnly: '--list-files-only',
    listFilesAbsolute: '--list-files-absolute',
    listFilesTarget: '--list-files-target',
    listFilesAffected: '--list-files-affected',
    print0: '--print0',

    write: '--write',
    outDir: '--out-dir',
    outFileExtension: '--out-file-extension',

    cache: '--cache',
    cacheFilename: '--cache-filename',
    cacheFilepath: '--cache-filepath',
    cacheStrategy: '--cache-strategy',
  }

  if (useStdin) {
    const unsupported: (keyof IOptions)[] = [
      'listFilesOnly',
      'listFilesAbsolute',
      'listFilesTarget',
      'listFilesAffected',
      'print0',
      'write',
      'outDir',
      'outFileExtension',
      'cache',
      'cacheFilename',
      'cacheFilepath',
      'cacheStrategy',
    ]

    const unsupportedOpts = unsupported.filter((o) => !!opts[o]).map((o) => optsMap[o])
    if (unsupportedOpts.length) {
      return `${unsupportedOpts.map((o) => `\`${o}\``).join(', ')} can't be used when formatting stdin`
    }
  }

  if (opts.write) {
    const unsupported: (keyof IOptions)[] = ['outDir', 'outFileExtension', 'listFilesOnly']

    const unsupportedOpt = unsupported.filter((o) => !!opts[o])[0]
    if (unsupportedOpt) {
      return `\`${optsMap[unsupportedOpt]}\` can't be used with \`--write\``
    }
  }
  if (opts.outFileExtension && !['uc', '.uc', 'ucode', '.ucode'].includes(opts.outFileExtension)) {
    return '`--out-file-extention` should be on of `.uc` (default) or `.ucode` (dot is optional)'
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

async function main() {
  const cwd = process.cwd()
  const argv = process.argv.slice(2)
  const searchFilesOpts = searchFilesParseArgv(argv)
  const opts = parseArgv(argv)

  const hasFilePatterns = searchFilesOpts.patterns.length > 0
  const useStdin = !hasFilePatterns && !process.stdin.isTTY

  const errorMessage = getOptsErrorMessage(opts, { useStdin })

  if (errorMessage) {
    console.error(errorMessage)
    process.exit(1)
  }

  let cache: Maybe<FilesCache> = null
  if (!useStdin && (opts.cache || opts.cacheFilename || opts.cacheFilepath)) {
    const cacheFilepath =
      opts.cacheFilepath ? findCacheFileByPath(opts.cacheFilepath) : findCacheFileByName(opts.cacheFilename ?? 'js2ucode')

    const _cache = new FilesCache(cacheFilepath, opts.cacheStrategy ?? 'content', getCacheExtraData())

    if (opts.cache) {
      cache = _cache
    } else {
      // drop cache
      _cache.deleteCacheFile()
    }
  }

  const files =
    useStdin ?
      (async function* () {
        yield '<stdin>'
      })()
    : searchFiles(searchFilesOpts)

  let isFirstLoggedItem = true
  let hasFiles = false

  for await (const sourceFile of files) {
    hasFiles = true
    let targetFile: Maybe<string> = null

    if (opts.outDir || opts.outFileExtension) {
      const sourceDirname = relative(cwd, dirname(sourceFile))
      const sourceExtname = extname(sourceFile)
      const sourceBasename = basename(sourceFile, sourceExtname)

      let { outFileExtension } = opts
      outFileExtension = outFileExtension && !outFileExtension.startsWith('.') ? `.${outFileExtension}` : '.uc'

      const targetDirname = opts.outDir ? join(opts.outDir, sourceDirname) : sourceDirname
      const targetBasename = sourceBasename
      const targetExtname = outFileExtension ? outFileExtension : sourceExtname

      targetFile = resolve(join(targetDirname, targetBasename + targetExtname))
    }

    const isSourceFileHasChanges = cache ? cache.isEntryHasChanges(sourceFile) : true

    let isProcessNeeded = false
    let skipReason = ''

    if (useStdin) {
      isProcessNeeded = true
    } else if (opts.write) {
      if (isSourceFileHasChanges) {
        isProcessNeeded = true
        targetFile = sourceFile
      }
    } else if (targetFile) {
      const isTargetFileExists = !opts.write && targetFile ? await fsExists(targetFile) : false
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

    let filePrintName = opts.listFilesTarget ? targetFile : sourceFile

    filePrintName = filePrintName && !opts.listFilesAbsolute ? relative(cwd, filePrintName) : filePrintName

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

      if (isProcessNeeded && !useStdin) {
        // after `cache.isEntryHasChanges()` entry was cached,
        // but `--list-files-only` shouldn't have side effects for subsequent call.
        // that why entry need remove from cache
        cache?.removeEntry(sourceFile)
      }

      continue
    }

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
      if (isProcessNeeded) {
        const content = useStdin ? await getStdin() : await readFile(sourceFile, 'utf8')
        const newContent = await processFileContent(content)

        isChanged = newContent !== content

        if (targetFile && isChanged) {
          await mkdirp(dirname(targetFile))
          await writeFile(targetFile, newContent)

          cache?.updateEntry(sourceFile)
        } else if (useStdin) {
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

        if (useStdin) {
          if (opts.verbose) {
            process.stdout.write(logFilenameRow.join(' '))
            process.stdout.write('\n')
          }
          if (stdoutContent) {
            process.stdout.write(stdoutContent)
          }
        } else {
          process.stdout.write(logFilenameRow.join(' '))
          process.stdout.write('\n')
        }

        isFirstLoggedItem = false
      }
    }
  }

  if (!hasFiles && opts.verbose) {
    console.warn('No files')
  }

  cache?.reconcile()
}

const BABEL_OPTS: babel.TransformOptions = {
  cloneInputAst: false,
  assumptions: {
    noNewArrows: true,
  },
  plugins: [
    '@babel/plugin-transform-destructuring',
    '@babel/plugin-transform-strict-mode',
    '@babel/plugin-transform-shorthand-properties',
    // '@babel/plugin-transform-optional-chaining',
    '@babel/plugin-transform-optional-catch-binding',
    // '@babel/plugin-transform-numeric-separator', // js only
    '@babel/plugin-transform-member-expression-literals',
    'babel-plugin-transform-remove-undefined',
    '@babel/plugin-transform-literals',
    ['@babel/plugin-transform-for-of', { assumeArray: true }],
    {
      visitor: {
        ThrowStatement(path) {
          // `throw ...` => `die(...)`
          path.replaceWith(babel.types.callExpression(babel.types.identifier('die'), [path.node.argument]))
        },
      },
    },
    // '@babel/plugin-transform-template-literals',
    // https://babeljs.io/docs/babel-plugin-transform-block-scoped-functions
    // '@babel/plugin-transform-block-scoped-functions', // ?
    // https://github.com/babel/babel/blob/main/packages/babel-plugin-transform-computed-properties/src/index.ts
    // '@babel/plugin-transform-computed-properties', // ?
    // '@babel/plugin-transform-reserved-words', // ?
    // '@babel/plugin-transform-regexp-modifiers', // ?
  ],
}

async function transpile(input: string): Promise<string> {
  if (!input) return input

  const result = await babel.transformAsync(input, BABEL_OPTS)

  return result?.code ?? ''
}

const PRETTIER_OPTS: prettier.Options = {
  endOfLine: 'lf',
  useTabs: false,
  tabWidth: 2,
  printWidth: 140,
  singleQuote: true,
  checkIgnorePragma: true,
  objectWrap: 'preserve',
  singleAttributePerLine: true,
  experimentalTernaries: true,
  experimentalOperatorPosition: 'end',
  // ...options,
  // required opts
  parser: 'babel',
  semi: true,
  trailingComma: 'none',
  arrowParens: 'always',
}

async function format(input: string): Promise<string> {
  if (!input) return input

  return await prettier.format(input, PRETTIER_OPTS)
}

async function processFileContent(content: string): Promise<string> {
  const transpiled = await transpile(content)
  const formatted = await format(transpiled)

  return formatted
}

function getCacheExtraData(): IEntryCacheExtraData {
  return {
    BABEL_OPTS,
    PRETTIER_OPTS,
  }
}

await main()
