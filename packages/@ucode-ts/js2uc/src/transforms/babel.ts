import { isNonNullable } from '@aak-core/_'
import { mergeDeep } from 'remeda'
import { transformAsync, transformSync, type BabelFileResult, type TransformOptions } from '@babel/core'
import pluginTransformDestructing from '@babel/plugin-transform-destructuring'
import pluginTransformParameters from '@babel/plugin-transform-parameters'
import pluginTransformStrictMode from '@babel/plugin-transform-strict-mode'
import pluginTransformShorthandProperties from '@babel/plugin-transform-shorthand-properties'
import pluginTransformOptionalCatchBinding from '@babel/plugin-transform-optional-catch-binding'
import pluginTransformMemberExpressionLiterals from '@babel/plugin-transform-member-expression-literals'
import pluginTransformLiterals from '@babel/plugin-transform-literals'
import pluginTransformForOf from '@babel/plugin-transform-for-of'
import pluginTransformRegexpModifiers from '@babel/plugin-transform-regexp-modifiers'
import { pluginTransformUcodeFixImportMemberNew, transformImportMemberNewReplacementsDefaults } from './babel/plugin-transform-ucode-fix-import-member-new.ts'
import { pluginTransformUcodeFixExportFrom } from './babel/plugin-transform-ucode-fix-export-from.ts'
import { pluginTransformUcodeFixExportFunction } from './babel/plugin-transform-ucode-fix-export-function.ts'
import { pluginTransformUcodeFixDollarInVariableName } from './babel/plugin-transform-ucode-fix-dollar-in-variable-name.ts'
import { pluginTransformUcodeFixUndefinedToNull } from './babel/plugin-transform-ucode-fix-undefined-to-null.ts'
import { pluginTransformUcodeFixMemberExpressionNumber as pluginTransformUcodeFixMemberExpressionNumber } from './babel/plugin-transform-ucode-fix-member-expression-number.ts'
import { pluginTransformUcodeFixVarLetConst } from './babel/plugin-transform-ucode-fix-var-let-const.ts'
import { pluginTransformUcodeFixNumberLiteral } from './babel/plugin-transform-ucode-fix-number-literal.ts'
import { pluginTransformUcodeFixThrow2Die } from './babel/plugin-transform-ucode-fix-throw-to-die.ts'
import { pluginTransformUcodeFixModuleExportsToReturn } from './babel/plugin-transform-ucode-fix-module-exports-to-return.ts'
import { pluginTansformUcodeAdvancedImportStripScriptsExtname, stripSourceScriptExtensions } from './babel/plugin-transform-ucode-advanced-import-strip-scripts-extname.ts'
import { pluginTransformUcodeAdvancedStripImportAwait } from './babel/plugin-transform-ucode-advanced-strip-import-await.ts'
import { pluginTransformUcodeAdvancedConsoleToPrintWarn } from './babel/plugin-transform-ucode-advanced-console-to-print-warn.ts'
import { pluginTransformUcodeAdvancedRequirePathToModuleName } from './babel/plugin-transform-ucode-advanced-require-path-to-module-name.ts'

export { type TransformOptions, stripSourceScriptExtensions }

export const BABEL_PRESET_UCODE: TransformOptions = {
  babelrc: false,
  configFile: false,
  sourceType: 'module',
  targets: 'fully supports es6',
  code: true,
  ast: false,
  cloneInputAst: false,
  parserOpts: {
    allowReturnOutsideFunction: true,
    strictMode: true,
  },
  generatorOpts: {
    comments: true,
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

export type BabelTransformOptions = {
  useStrict?: boolean
  stripSourceScriptExtensions?: boolean
  importMemberNewReplacements?: NonNullable<typeof transformImportMemberNewReplacementsDefaults>
}

export function getOptionsWithDefaults(opts?: BabelTransformOptions): Required<BabelTransformOptions> {
  const {
    useStrict = true,
    stripSourceScriptExtensions = true,
    importMemberNewReplacements = {}
  } = opts ?? {}

  return {
    useStrict,
    stripSourceScriptExtensions,
    importMemberNewReplacements,
  }
}

export function getBabelOptions(opts?: BabelTransformOptions, babelOpts?: TransformOptions): TransformOptions {
  const {
    useStrict,
    stripSourceScriptExtensions,
    importMemberNewReplacements,
  } = getOptionsWithDefaults(opts ?? {})

  return mergeDeep(babelOpts ?? {}, {
    ...BABEL_PRESET_UCODE,
    plugins: [
      ...(babelOpts?.plugins ?? []),
      ...(BABEL_PRESET_UCODE.plugins ?? []),
      useStrict ? pluginTransformStrictMode : null,
      pluginTransformOptionalCatchBinding,
      pluginTransformDestructing,
      pluginTransformParameters,
      pluginTransformShorthandProperties,
      pluginTransformMemberExpressionLiterals,
      pluginTransformUcodeFixMemberExpressionNumber,
      [pluginTransformForOf, { assumeArray: true }],
      pluginTransformRegexpModifiers,
      pluginTransformUcodeFixNumberLiteral,
      pluginTransformLiterals,
      pluginTransformUcodeFixImportMemberNew({
        replacements: mergeDeep(transformImportMemberNewReplacementsDefaults ?? {}, importMemberNewReplacements),
      }),
      stripSourceScriptExtensions ? pluginTansformUcodeAdvancedImportStripScriptsExtname : null,
      pluginTransformUcodeAdvancedRequirePathToModuleName,
      pluginTransformUcodeAdvancedStripImportAwait,
      pluginTransformUcodeFixModuleExportsToReturn,
      pluginTransformUcodeFixExportFrom,
      pluginTransformUcodeFixExportFunction,
      pluginTransformUcodeFixUndefinedToNull,
      pluginTransformUcodeFixVarLetConst,
      pluginTransformUcodeFixDollarInVariableName,
      pluginTransformUcodeFixThrow2Die,
      pluginTransformUcodeAdvancedConsoleToPrintWarn,
    ].filter(isNonNullable),
  })
}

export async function babelTransform(source: string, opts?: BabelTransformOptions, babelOpts?: TransformOptions): Promise<Pick<BabelFileResult, 'code' | 'map'>> {
  const { code, map } = (await transformAsync(source, getBabelOptions(opts, babelOpts))) ?? {}
  return { code, map }
}

export function babelTransformSync(source: string, opts?: BabelTransformOptions, babelOpts?: TransformOptions): Pick<BabelFileResult, 'code' | 'map'> {
  const { code, map } = transformSync(source, getBabelOptions(opts, babelOpts)) ?? {}
  return { code, map }
}
