/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Pretty } from '@aak-core/types'
import { arrayItemsGuard, isNonNullable, isNullable, objectKeysGuard } from '@aak-core/_'
import { type BabelFileResult, type TransformOptions, parse, types as t, transformAsync, transformFromAstAsync } from '@babel/core'
import pluginTransformDestructing from '@babel/plugin-transform-destructuring'
import pluginTransformForOf from '@babel/plugin-transform-for-of'
import pluginTransformLiterals from '@babel/plugin-transform-literals'
import pluginTransformMemberExpressionLiterals from '@babel/plugin-transform-member-expression-literals'
import pluginTransformOptionalCatchBinding from '@babel/plugin-transform-optional-catch-binding'
import pluginTransformParameters from '@babel/plugin-transform-parameters'
import pluginTransformRegexpModifiers from '@babel/plugin-transform-regexp-modifiers'
import pluginTransformShorthandProperties from '@babel/plugin-transform-shorthand-properties'
import pluginTransformStrictMode from '@babel/plugin-transform-strict-mode'
import { merge, omit } from 'es-toolkit'
// import { stripJs2UcIgnoreComments } from './babel.ts'
import { pluginTransformUcodeAdvancedFlattenUnary } from './plugins/plugin-transform-ucode-advanced-flatten-unary.ts'
import { pluginTransformUcodeAdvancedImportStripScriptsExtname } from './plugins/plugin-transform-ucode-advanced-import-strip-scripts-extname.ts'
// import { pluginTransformUcodeAdvancedConsoleToPrintWarn } from './babel/plugin-transform-ucode-advanced-console-to-print-warn.ts'
import { pluginTransformUcodeAdvancedRequirePathToModuleName } from './plugins/plugin-transform-ucode-advanced-require-path-to-module-name.ts'
import { pluginTransformUcodeAdvancedStripImportAwait } from './plugins/plugin-transform-ucode-advanced-strip-import-await.ts'
import { pluginTransformUcodeFixDollarInVariableName } from './plugins/plugin-transform-ucode-fix-dollar-in-variable-name.ts'
import { pluginTransformUcodeFixExportFrom } from './plugins/plugin-transform-ucode-fix-export-from.ts'
import { pluginTransformUcodeFixExportFunction } from './plugins/plugin-transform-ucode-fix-export-function.ts'
import { pluginTransformUcodeFixForInitScope } from './plugins/plugin-transform-ucode-fix-for-init-scope.ts'
import {
  pluginTransformUcodeFixImportMemberNew,
  transformImportMemberNewReplacementsDefaults,
} from './plugins/plugin-transform-ucode-fix-import-member-new.ts'
import { pluginTransformUcodeFixInOperator } from './plugins/plugin-transform-ucode-fix-in-operator.ts'
import { pluginTransformUcodeFixLetConst } from './plugins/plugin-transform-ucode-fix-let-const.ts'
import { pluginTransformUcodeFixMemberExpressionNumber } from './plugins/plugin-transform-ucode-fix-member-expression-number.ts'
import { pluginTransformUcodeFixModuleExportsToReturn } from './plugins/plugin-transform-ucode-fix-module-exports-to-return.ts'
import { pluginTransformUcodeFixNamedFunctionAssignment } from './plugins/plugin-transform-ucode-fix-named-function-assignment.ts'
import { pluginTransformUcodeFixNumbersOperations } from './plugins/plugin-transform-ucode-fix-numbers-ops.ts'
import { pluginTransformUcodeFixNumbers } from './plugins/plugin-transform-ucode-fix-numbers.ts'
import { pluginTransformUcodeFixPowOrder } from './plugins/plugin-transform-ucode-fix-pow-order.ts'
import { pluginTransformUcodeFixThrowToDie } from './plugins/plugin-transform-ucode-fix-throw-to-die.ts'
import { pluginTransformUcodeFixTryFinally } from './plugins/plugin-transform-ucode-fix-try-finally.ts'
import { pluginTransformUcodeFixTypeofToType } from './plugins/plugin-transform-ucode-fix-typeof-to-type.ts'
import { pluginTransformUcodeFixUndefinedToNull } from './plugins/plugin-transform-ucode-fix-undefined-to-null.ts'
import { pluginTransformUcodeFixUsageBeforeDeclaration } from './plugins/plugin-transform-ucode-fix-usage-before-declaration.ts'
import {
  type PluginTransformUcodeOptimizationInliningOnelinerFunctionsOptions,
  pluginTransformUcodeOptimizationInliningOnelinerFunctions,
} from './plugins/plugin-transform-ucode-optimization-inlining-oneliner-functions.ts'
import { pluginTransformUcodeOptimizationReduceFunctionsCalling } from './plugins/plugin-transform-ucode-optimization-reduce-functions-calling.ts'

// import { pluginTransformUcodeOptimizationRemoveUnused } from './plugins/plugin-transform-ucode-optimization-remove-unused.ts'

export * from './plugins/utils/isUcodeNode.ts'
export * from './plugins/utils/ucodePlugin.ts'
export * from './plugins/utils/consts.ts'
export { stripSourceScriptExtensions } from './plugins/plugin-transform-ucode-advanced-import-strip-scripts-extname.ts'
export {
  pluginTransformDestructing,
  pluginTransformForOf,
  pluginTransformLiterals,
  pluginTransformMemberExpressionLiterals,
  pluginTransformOptionalCatchBinding,
  pluginTransformParameters,
  pluginTransformRegexpModifiers,
  pluginTransformShorthandProperties,
  pluginTransformStrictMode,
  pluginTransformUcodeAdvancedFlattenUnary,
  pluginTransformUcodeAdvancedImportStripScriptsExtname,
  pluginTransformUcodeAdvancedRequirePathToModuleName,
  pluginTransformUcodeAdvancedStripImportAwait,
  pluginTransformUcodeFixDollarInVariableName,
  pluginTransformUcodeFixPowOrder,
  pluginTransformUcodeFixForInitScope,
  pluginTransformUcodeFixExportFrom,
  pluginTransformUcodeFixExportFunction,
  transformImportMemberNewReplacementsDefaults,
  pluginTransformUcodeFixImportMemberNew,
  pluginTransformUcodeFixMemberExpressionNumber,
  pluginTransformUcodeFixModuleExportsToReturn,
  pluginTransformUcodeFixNumbers,
  pluginTransformUcodeFixNumbersOperations,
  pluginTransformUcodeFixThrowToDie,
  pluginTransformUcodeFixTypeofToType,
  pluginTransformUcodeFixTryFinally,
  pluginTransformUcodeFixUndefinedToNull,
  // pluginTransformUcodeFixVarLetConst,
}

const defaults: Omit<TransformOptions, 'plugins'> = {
  babelrc: false,
  configFile: false,
  sourceType: 'module',
  sourceMaps: false,
  // targets: 'fully supports es6',
  targets: {
    chrome: '61',
    firefox: '60',
    safari: '11',
    edge: '16',
  },
  code: true,
  ast: true,
  cloneInputAst: true,
  comments: true,
  // shouldPrintComment: () => false,
  parserOpts: {
    allowReturnOutsideFunction: true,
    strictMode: true,
    createParenthesizedExpressions: true,
  },
  generatorOpts: {
    // comments: true,
    minified: false,
    concise: false,
    retainFunctionParens: true,
    // retainLines: true,
    compact: false,
    // sourceMaps: false,
    auxiliaryCommentBefore: '',
    auxiliaryCommentAfter: '',
    jsescOption: {
      quotes: 'single',
      minimal: false,
      es6: false,
    },
  },
  assumptions: {
    // arrayLikeIsIterable: false, // make sense when `iterableIsArray: false`
    constantReexports: true,
    enumerableModuleMeta: true,
    ignoreFunctionLength: true,
    ignoreToPrimitiveHint: true,
    iterableIsArray: true,
    mutableTemplateObject: true,
    noDocumentAll: false,
    noIncompleteNsImportDetection: false,
    noNewArrows: true,
    objectRestNoSymbols: true,
    pureGetters: true,
    setComputedProperties: true,
    setSpreadProperties: true,
    skipForOfIteratorClosing: true,
  },
}

export function getBabelUcOptions(opts?: BabelUcOptions | null | undefined): Omit<TransformOptions, 'plugins'> {
  return merge(
    { ...defaults },
    omit(
      opts ?? {},
      objectKeysGuard<BabelUcPluginsOptions>()([
        'useStrict',
        'stripSourceScriptExtensions',
        'importMemberNewReplacements',
        'inliningOnelinerFunctionsMaxLength',
        'optimization',
      ]),
    ),
  )
}

export type BabelUcPluginsOptions = {
  useStrict?: boolean
  stripSourceScriptExtensions?: boolean
  importMemberNewReplacements?: NonNullable<typeof transformImportMemberNewReplacementsDefaults>
  /** @default 150 */
  inliningOnelinerFunctionsMaxLength?: PluginTransformUcodeOptimizationInliningOnelinerFunctionsOptions['maxLength']
  optimization?: boolean | Partial<BabelUcPluginsOptionsOptimization>
}

type BabelUcPluginsOptionsOptimization = {
  inliningOnelinerFunctions: boolean
  reduceFunctionsCalling: boolean
  // removeUnused: boolean
}

// type BabelUcPluginsOptionsNormalized = Omit<BabelUcPluginsOptions, 'optimization'> & {
//   optimization: BabelUcPluginsOptionsOptimization
// }

export function getBabelUcPluginsOptions(opts?: BabelUcPluginsOptions | null) /* : BabelUcPluginsOptionsNormalized */ {
  const {
    useStrict = true,
    stripSourceScriptExtensions = true,
    importMemberNewReplacements = {},
    inliningOnelinerFunctionsMaxLength,
  } = opts ?? {}

  const optimization = {} as BabelUcPluginsOptionsOptimization

  for (const key of arrayItemsGuard<keyof BabelUcPluginsOptionsOptimization>()([
    'inliningOnelinerFunctions',
    'reduceFunctionsCalling',
    // 'removeUnused',
  ])) {
    optimization[key] = typeof opts?.optimization === 'boolean' ? opts.optimization : (opts?.optimization?.[key] ?? true)
  }

  return {
    useStrict,
    stripSourceScriptExtensions,
    importMemberNewReplacements,
    inliningOnelinerFunctionsMaxLength,
    optimization,
  }
}

export function getBabelUcPlugins(opts?: BabelUcPluginsOptions | null): NonNullable<TransformOptions['plugins']> {
  const { useStrict, stripSourceScriptExtensions, importMemberNewReplacements } = getBabelUcPluginsOptions(opts ?? {})

  return [
    useStrict ? pluginTransformStrictMode : null,
    pluginTransformOptionalCatchBinding,
    pluginTransformDestructing,
    pluginTransformParameters,
    pluginTransformShorthandProperties,
    pluginTransformMemberExpressionLiterals,
    pluginTransformUcodeAdvancedFlattenUnary,
    pluginTransformUcodeFixMemberExpressionNumber,
    [pluginTransformForOf, { assumeArray: true }],
    pluginTransformRegexpModifiers,
    pluginTransformUcodeFixNumbers,
    pluginTransformUcodeFixNumbersOperations,
    pluginTransformLiterals,
    pluginTransformUcodeFixImportMemberNew({
      replacements: merge(transformImportMemberNewReplacementsDefaults ?? {}, importMemberNewReplacements),
    }),
    stripSourceScriptExtensions ? pluginTransformUcodeAdvancedImportStripScriptsExtname : null,
    pluginTransformUcodeAdvancedRequirePathToModuleName,
    pluginTransformUcodeAdvancedStripImportAwait,
    pluginTransformUcodeFixModuleExportsToReturn,
    pluginTransformUcodeFixExportFrom,
    pluginTransformUcodeFixExportFunction,
    pluginTransformUcodeFixTryFinally,
    pluginTransformUcodeFixUndefinedToNull,
    pluginTransformUcodeFixInOperator,
    pluginTransformUcodeFixLetConst,
    pluginTransformUcodeFixNamedFunctionAssignment,
    pluginTransformUcodeFixDollarInVariableName,
    pluginTransformUcodeFixPowOrder,
    pluginTransformUcodeFixForInitScope,
    pluginTransformUcodeFixThrowToDie,
    pluginTransformUcodeFixTypeofToType,
    // pluginTransformUcodeAdvancedConsoleToPrintWarn,
  ].filter(isNonNullable)
}

type Plugins = ReadonlyArray<Plugin | null | undefined> | null | undefined
type Plugin = NonNullable<TransformOptions['plugins']>[number]

export type BabelUcOptions = BabelUcPluginsOptions &
  Omit<TransformOptions, 'plugins'> & {
    plugins?: Plugins
  }

// prettier-ignore
type TransformResult = Pretty<
  & { code: NonNullable<BabelFileResult['code']> }
  & Pick<BabelFileResult, 'map' | 'ast'>
>

export async function babelUc(
  source: string | t.File,
  options?: Partial<BabelUcOptions> | null | undefined,
): Promise<TransformResult | null> {
  const opts = {
    ...getBabelUcOptions(options),
    plugins: (options?.plugins ?? []).filter(isNonNullable),
  }

  const { code, map, ast } = (typeof source === 'string' ? await transformAsync(source, opts) : await transformFromAstAsync(source)) ?? {}

  return isNullable(code) ? null : { code, map, ast }
}

export type Js2UcOptions = BabelUcPluginsOptions &
  Omit<TransformOptions, 'plugins'> & {
    prePlugins?: Plugins
    postPlugins?: Plugins
  }

export async function js2uc(source: string | t.File, options?: Partial<Js2UcOptions> | null | undefined): Promise<TransformResult | null> {
  const { prePlugins, postPlugins, ...opts } = options ?? {}

  const { optimization, inliningOnelinerFunctionsMaxLength } = getBabelUcPluginsOptions(opts)

  const babelOpts = {
    ...getBabelUcOptions(opts),
    plugins: [
      ...(prePlugins ?? []),
      ...getBabelUcPlugins(opts),
      ...(postPlugins ?? []),
      ...// prettier-ignore
      (optimization.inliningOnelinerFunctions
        ? [
            pluginTransformUcodeOptimizationInliningOnelinerFunctions({ maxLength: inliningOnelinerFunctionsMaxLength }),
            pluginTransformUcodeFixUsageBeforeDeclaration
          ]
        : [pluginTransformUcodeFixUsageBeforeDeclaration]),
      optimization.reduceFunctionsCalling ? pluginTransformUcodeOptimizationReduceFunctionsCalling : null,
      // optimization.removeUnused ? pluginTransformUcodeOptimizationRemoveUnused : null,
    ].filter(isNonNullable),
  }

  const res = await babelUc(source, babelOpts)
  if (!res || isNullable(res.code)) return null

  const { code } = res
  if (code) {
    res.code = spacesToTabs(code, babelOpts) ?? res.code
  }

  return isNullable(res.code) ? null : res
}

function spacesToTabs(code: string, options: Partial<BabelUcOptions>, spacesPerIndent = 2): string | null {
  const opts = {
    ...getBabelUcOptions(options),
    plugins: (options?.plugins ?? []).filter(isNonNullable),
  }

  const ast = parse(code, opts)
  if (!ast) return null

  const ignoreRanges: Array<[number, number]> = (ast.comments ?? []).filter((c) => c.type === 'CommentBlock').map((c) => [c.start!, c.end!])

  const walk = (node: t.Node) => {
    if (!node || typeof node !== 'object') return
    if (node.type === 'TemplateLiteral' && isNonNullable(node.start) && isNonNullable(node.end)) {
      ignoreRanges.push([node.start, node.end])
      return
    }
    for (const key of Object.keys(node)) {
      // @ts-expect-error walk through any
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const val = node[key] as any
      if (Array.isArray(val)) val.forEach(walk)
      else walk(val)
    }
  }
  walk(ast.program)

  return code.replace(/^( +)/gm, (match, spaces, index) => {
    const isInsideIgnored = ignoreRanges.some(([start, end]) => index > start && index < end)
    if (isInsideIgnored) return match
    return '\t'.repeat(Math.floor(spaces.length / spacesPerIndent)) + ' '.repeat(spaces.length % spacesPerIndent)
  })
}
