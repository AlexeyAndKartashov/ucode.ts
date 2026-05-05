#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

import type { Maybe } from 'tsutils'
import * as babel from '@babel/core'
import * as prettier from 'prettier'
import getStdin from 'get-stdin'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { basename, extname, join, relative, resolve } from 'pathe'
import { keys, pick } from 'remeda'
import yparser from 'yargs-parser'
import { searchFiles, parseArgv as searchFilesParseArgv } from './searchFiles.ts'
import { FilesCache, type IEntryCacheExtraData } from './utils/FilesCache.ts'
import { findCacheFileByName, findCacheFileByPath } from './utils/findCacheFile.ts'
import { fsExists } from './utils/fsExists.ts'
import { mkdirp } from './utils/mkdirp.ts'

/**
 * Бандлинг:
 * @todo
 *
 * ```sh
 *  npx esbuild packages/usr/share/wizard/generators/nginx.uc.ts --bundle --minify --packages=external --format=esm  --outfile=packages/usr/share/wizard/generators/nginx.bundle.uc \
 * && ./tools/js2ucode.ts packages/usr/share/wizard/generators/nginx.bundle.uc --write
 * ```
 * ```sh
 *  npx esbuild packages/usr/share/wizard/generators/nginx.uc.ts --bundle --minify-whitespace --minify-syntax --packages=external --format=esm \
 *  --outfile=packages/usr/share/wizard/generators/nginx.bundle.uc && ./tools/js2ucode.ts packages/usr/share/wizard/generators/nginx.bundle.uc --write
 * ```
 */

/**
 * todo:
 * `p-map`, `{ concurrency: os.cpus().length }`
 *
 * `const reservedPaths = new Set();` - избежать коллизии внутри одного запуска
 */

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

  const { outDir } = opts
  const outFileExtension = opts.outFileExtension && !opts.outFileExtension.startsWith('.') ? `.${opts.outFileExtension}` : '.uc'

  for await (const sourceFile of files) {
    hasFiles = true
    let targetFile: Maybe<string> = null

    if (outDir || !useStdin) {
      const sourceDirname = relative(cwd, dirname(sourceFile))
      const sourceExtname = extname(sourceFile)
      const sourceBasename = basename(sourceFile, sourceExtname)

      const targetDirname = outDir ? join(outDir, sourceDirname) : sourceDirname
      const targetBasename = sourceBasename
      // prettier-ignore
      const targetExtname = outFileExtension
        ? extname(sourceBasename) !== outFileExtension ? outFileExtension : ''
        : sourceExtname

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
  parserOpts: {
    allowReturnOutsideFunction: true,
  },
  assumptions: {
    noNewArrows: true,
    iterableIsArray: true,
    objectRestNoSymbols: true,
    ignoreFunctionLength: true,
    // ignoreToPrimitiveHint: true,
  },
  plugins: [
    '@babel/plugin-transform-destructuring',
    '@babel/plugin-transform-parameters',
    '@babel/plugin-transform-strict-mode',
    '@babel/plugin-transform-shorthand-properties',
    // '@babel/plugin-transform-optional-chaining',
    '@babel/plugin-transform-optional-catch-binding',
    // '@babel/plugin-transform-numeric-separator', // js only
    '@babel/plugin-transform-member-expression-literals',
    'babel-plugin-transform-remove-undefined',
    '@babel/plugin-transform-literals',
    ['@babel/plugin-transform-for-of', { assumeArray: true }],
    // '@babel/plugin-transform-template-literals', // needs imported `loudash` in transpiled files
    // https://babeljs.io/docs/babel-plugin-transform-block-scoped-functions
    // '@babel/plugin-transform-block-scoped-functions', // ?
    // https://github.com/babel/babel/blob/main/packages/babel-plugin-transform-computed-properties/src/index.ts
    // '@babel/plugin-transform-computed-properties', // ?
    // '@babel/plugin-transform-reserved-words', // ?
    // '@babel/plugin-transform-regexp-modifiers', // ?
    () => {
      /**
       * from:
       * ```js
       * import { _new } from 'uclient'
       * import { _new as newInstance } from 'uclient'
       * import { create } from 'uclient'
       * import { create as getInstance } from 'uclient'
       * import * as client from 'uclient'
       * import * as struct from 'struct'
       *
       * client.create()
       *
       * function test() {
       *   function test2() {
       *     const client = {
       *       create() {}
       *     }
       *
       *     client.create(234)
       *     struct.create()
       *   }
       *
       *   {
       *     client._new(123)
       *   }
       * }
       * ```
       *
       * to:
       * ```js
       * import { new as _new } from 'uclient'
       * import { new as newInstance } from 'uclient'
       * import { new as create } from 'uclient'
       * import { new as getInstance } from 'uclient'
       * import * as client from 'uclient'
       * import * as struct from 'struct'
       *
       * client['new']()
       *
       * function test() {
       *   function test2() {
       *     const client = {
       *       create: function () {}
       *     }
       *
       *     client.create(234)
       *     struct['new']()
       *   }
       *   {
       *     client['new'](123)
       *   }
       * }
       * ```
       */

      const ImportReplacements: {
        [moduleName: string]: {
          [from: string]: string
        }
      } = {
        uclient: {
          _new: 'new',
          create: 'new',
        },
        struct: {
          _new: 'new',
          create: 'new',
        },
      }

      type TModuleName = string

      const moduleNameByNamespace: {
        [namespace: string]: TModuleName
      } = {}

      return {
        name: 'transform-ucode-fix-imports-new',
        visitor: {
          ImportDeclaration(path) {
            const moduleName = path.node.source.value
            const replacements = ImportReplacements[moduleName]
            if (!replacements) return

            let hasChanges = false

            const specifiers = path.node.specifiers.map((node) => {
              if (node.type === 'ImportSpecifier' && node.imported.type === 'Identifier') {
                const newImportedName = replacements[node.imported.name]
                if (!newImportedName) return node

                hasChanges = true

                return {
                  ...node,
                  imported: {
                    ...node.imported,
                    name: newImportedName,
                  },
                  local: node.local ?? babel.types.identifier(node.imported.name),
                }
              } else if (node.type === 'ImportNamespaceSpecifier' && node.local.type == 'Identifier') {
                moduleNameByNamespace[node.local.name] = moduleName
              }

              return node
            })

            if (hasChanges) {
              path.replaceWith(babel.types.importDeclaration(specifiers, path.node.source))
              path.scope.crawl()
            }
          },
          ExpressionStatement(path) {
            if (path.node.expression.type !== 'CallExpression' || path.node.expression.callee.type !== 'MemberExpression') return

            const { callee } = path.node.expression

            if (callee.object.type !== 'Identifier' || callee.property.type !== 'Identifier') return

            const calleeObject = callee.object.name
            const calleeProperty = callee.property.name

            if (!calleeObject || !calleeProperty || !moduleNameByNamespace[calleeObject]) return

            const moduleName = moduleNameByNamespace[calleeObject]
            const replaceTo = ImportReplacements[moduleName]?.[calleeProperty]

            if (!replaceTo) return

            const binding = path.scope.getBinding(calleeObject)
            const program = path.scope.getProgramParent()

            if (binding?.scope !== program) return

            path.replaceWith(
              babel.types.expressionStatement({
                ...path.node.expression,
                callee: {
                  ...path.node.expression.callee,
                  property: {
                    type: 'Identifier',
                    name: replaceTo,
                  },
                },
              }),
            )
            path.scope.crawl()
          },
        },
      } as babel.PluginItem
    },
    () => {
      /**
       * ```js
       * // import something from 'something.js';
       * import something from 'something.uc';
       *
       * // import something from 'something.uc.js';
       * import something from 'something.uc';
       *
       * // import something from 'something.ucode.js';
       * import something from 'something.ucode';
       * ```
       */

      const ucodeJsExtRE = /\.uc(ode)?\.js$/
      const jsExtRE = /\.js$/

      return {
        name: 'transform-ucode-module-js-fix',
        visitor: {
          ImportDeclaration(path) {
            const sourceValue = path.node.source.value

            if (!sourceValue.endsWith('.js')) return

            path.node.source.value = path.node.source.value.replace(ucodeJsExtRE, '.uc$1').replace(jsExtRE, '.uc')
          },
        },
      } as babel.PluginItem
    },
    () => {
      /**
       * ```js
       * // import { open } from 'fs';
       * // export { open }
       *
       * import { open } from 'fs';
       * const fs_open_ = open;
       * export { fs_open_ as open };
       *
       *
       * // import { open } from 'fs';
       * // export default open
       *
       * import { open } from 'fs';
       * const fs_open_ = open;
       * export default fs_open_;
       *
       *
       * // export { default } from 'moduleName'
       *
       * import moduleName_ from "moduleName";
       * const moduleName__ = moduleName_;
       * export { moduleName__ as default };
       *
       *
       * // export { default as defaultMethod, methodOne, methodTwo as methodThree } from 'moduleName'
       *
       * import moduleName_, { methodOne as moduleName_methodOne_, methodTwo as moduleName_methodTwo_ } from "moduleName";
       * const moduleName__ = moduleName_,
       *   moduleName_methodOne__ = moduleName_methodOne_,
       *   moduleName_methodTwo__ = moduleName_methodTwo_;
       * export { moduleName__ as defaultMethod, moduleName_methodOne__ as methodOne, moduleName_methodTwo__ as methodThree };
       *
       *
       * // export { defaultMethod as default, methodTwo, methodThree as methodFour } from 'moduleName'
       *
       * import { defaultMethod as moduleName_defaultMethod_, methodTwo as moduleName_methodTwo_2, methodThree as moduleName_methodThree_ } from "moduleName";
       * const moduleName_defaultMethod__ = moduleName_defaultMethod_,
       *   moduleName_methodTwo__2 = moduleName_methodTwo_2,
       *   moduleName_methodThree__ = moduleName_methodThree_;
       * export { moduleName_defaultMethod__ as default, moduleName_methodTwo__2 as methodTwo, moduleName_methodThree__ as methodFour };
       * ```
       */

      type TImportSpecifierLocalName = string
      type TImportSourceValue = string
      const importedSpecifiers = new Map<TImportSpecifierLocalName, TImportSourceValue>()

      return {
        name: 'transform-ucode-module-reexports',
        visitor: {
          ImportDeclaration(path) {
            path.node.specifiers.forEach((spec) => {
              importedSpecifiers.set(spec.local.name, path.node.source.value)
            })
          },
          ExportDefaultDeclaration(path) {
            // console.log(inspect(path.node))

            if (path.node.declaration.type !== 'Identifier') return

            const { name } = path.node.declaration

            const importSourceName = importedSpecifiers.get(name)
            if (!importSourceName) return

            const middleVarName = path.scope.generateUidIdentifier(`${importSourceName}_${name}`)

            const defNode = babel.types.variableDeclaration('const', [
              babel.types.variableDeclarator(middleVarName, babel.types.identifier(name)),
            ])
            path.insertBefore(defNode)

            path.node.declaration.name = middleVarName.name
          },
          ExportNamedDeclaration(path) {
            // console.log(inspect(path.node))
            if (path.node.source) {
              const newImportSpecifiers: Array<babel.types.ImportSpecifier | babel.types.ImportDefaultSpecifier> = []
              const exportSourceName = path.node.source.value

              const definitions: Array<[middleVarName: babel.types.Identifier, exportedVarName: babel.types.Identifier]> = []

              path.node.specifiers.forEach((spec) => {
                switch (spec.type) {
                  case 'ExportSpecifier': {
                    const exportLocalName = spec.local.name
                    const isExportedNameStringLiteral = spec.exported.type === 'StringLiteral'
                    const isDefaultExport = exportLocalName === 'default'

                    let importedSpecifierName: string

                    if (isDefaultExport) {
                      const importedDefaultIdentifier = path.scope.generateUidIdentifier(`${exportSourceName}`)

                      importedSpecifierName = importedDefaultIdentifier.name
                      newImportSpecifiers.push(babel.types.importDefaultSpecifier(importedDefaultIdentifier))
                    } else {
                      const importedIdentifier = path.scope.generateUidIdentifier(`${exportSourceName}_${exportLocalName}`)

                      importedSpecifierName = importedIdentifier.name
                      newImportSpecifiers.push(
                        babel.types.importSpecifier(
                          importedIdentifier,
                          // prettier-ignore
                          isExportedNameStringLiteral
                            ? babel.types.stringLiteral(spec.local.name)
                            : babel.types.identifier(spec.local.name),
                        ),
                      )
                    }

                    const middleVarName = path.scope.generateUidIdentifier(`${importedSpecifierName}`)

                    definitions.push([middleVarName, babel.types.identifier(importedSpecifierName)])
                    spec.local.name = middleVarName.name

                    break
                  }
                }
              })

              if (newImportSpecifiers) {
                const programPath = path.findParent((p) => p.isProgram()) as babel.NodePath<babel.types.Program> | null
                const importDeclaration = babel.types.importDeclaration(newImportSpecifiers, babel.types.stringLiteral(exportSourceName))

                programPath && programPath.unshiftContainer('body', importDeclaration)
                path.node.source = null
              }

              if (definitions.length) {
                const defNode = babel.types.variableDeclaration(
                  'const',
                  definitions.map(([middleVarName, exportedVarName]) => babel.types.variableDeclarator(middleVarName, exportedVarName)),
                )
                path.insertBefore(defNode)
              }
            } else {
              const definitions: Array<[middleVarName: babel.types.Identifier, exportedVarName: babel.types.Identifier]> = []

              path.node.specifiers.forEach((spec) => {
                switch (spec.type) {
                  case 'ExportSpecifier': {
                    const { name } = spec.local

                    const importSourceName = importedSpecifiers.get(name)
                    if (!importSourceName) return

                    const middleVarName = path.scope.generateUidIdentifier(`${importSourceName}_${name}`)

                    definitions.push([middleVarName, babel.types.identifier(name)])
                    spec.local.name = middleVarName.name

                    break
                  }
                }
              })

              if (definitions.length) {
                const defNode = babel.types.variableDeclaration(
                  'const',
                  definitions.map(([middleVarName, exportedVarName]) => babel.types.variableDeclarator(middleVarName, exportedVarName)),
                )
                path.insertBefore(defNode)
              }
            }
          },
        },
      } as babel.PluginItem
    },
    {
      name: 'transform-ucode-rename-dollar-in-variable-name',
      visitor: {
        Program(path) {
          const allBindings = path.scope.getAllBindings()

          for (const oldName in allBindings) {
            if (oldName.includes('$')) {
              let newName = oldName.replace(/\$/g, '_')

              if (path.scope.hasBinding(newName) || path.scope.hasGlobal(newName)) {
                newName = path.scope.generateUid(newName)
              }

              path.scope.rename(oldName, newName)
            }
          }
        },
      },
    },
    {
      name: 'transform-ucode-throw-to-die',
      visitor: {
        ThrowStatement(path) {
          // `throw ...` => `die(...)`
          path.replaceWith(babel.types.callExpression(babel.types.identifier('die'), [path.node.argument]))
        },
      },
    },
    {
      name: 'transform-ucode-undefined-to-null',
      visitor: {
        Identifier(path) {
          // `undefined` => `null`
          if (path.node.name === 'undefined' && !path.scope.getBinding('undefined')) {
            path.replaceWith(babel.types.nullLiteral())
          }
        },
        UnaryExpression(path) {
          // `void 0` => `null`
          if (path.node.operator === 'void' && babel.types.isNumericLiteral(path.node.argument) && path.node.argument.value === 0) {
            path.replaceWith(babel.types.nullLiteral())
          }
        },
      },
    },
    {
      name: 'transform-ucode-member-expressions-numbers',
      visitor: {
        ObjectProperty({ node }) {
          if (babel.types.isNumericLiteral(node.key)) {
            node.key = babel.types.stringLiteral(`${node.key.value}`)
          }
        },
      },
    },
    {
      name: 'transform-ucode-var-to-let',
      visitor: {
        VariableDeclaration(path) {
          if (path.node.kind === 'var') {
            path.node.kind = 'let'
          }

          if (path.node.kind === 'let') {
            const parent = path.parent
            const parentType = parent.type

            const isLoopHeader =
              (parentType === 'ForStatement' && path.key === 'init') ||
              (parentType === 'ForInStatement' && path.key === 'left') ||
              (parentType === 'ForOfStatement' && path.key === 'left')

            if (isLoopHeader) return

            const declarations = path.get('declarations')

            const canBeConst = declarations.every((decl) => {
              const id = decl.get('id')
              if (id.isIdentifier()) {
                const binding = path.scope.getBinding(id.node.name)
                return binding && binding.constant
              }
              return false
            })

            if (canBeConst) {
              path.node.kind = 'const'
            }
          }
        },
      },
    } as babel.PluginItem,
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
  let result: string = content
  result = await format(result)
  result = await transpile(result)

  return result
}

function getCacheExtraData(): IEntryCacheExtraData {
  return {
    BABEL_OPTS,
    PRETTIER_OPTS,
  }
}

await main()
