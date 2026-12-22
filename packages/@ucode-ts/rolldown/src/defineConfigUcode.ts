/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybeArray } from '@aak-core/types'
import { isNullable, objectKeysGuard } from '@aak-core/_'
import { omit } from 'es-toolkit'
import { type RolldownOptions, defineConfig } from 'rolldown'
import { type Js2UcOptions, js2uc } from 'rolldown-plugin-js2uc'
// import { type StripRegionCommentsPluginOptions, stripRegionComments } from 'rolldown-plugin-strip-region-comments'
import { type AnalyzerPluginOptions, analyzer, unstableRolldownAdapter } from 'vite-bundle-analyzer'
import { AMBIENT_UCODE_MODULES_RE } from './consts.ts'
import { getOutputAsNonEmptyArray } from './utils.ts'

/**
 * App - esm
 * AppRequirable - cjs
 * LibModule - esm
 * LibRequirable - cjs
 */

const DEFAULT_OUTPUT_DIR = 'dist'

export type RolldownOptionsUcodeBase = {
  js2uc?: Js2UcOptions
  // /** @default true */
  // stripRegionComments?: boolean | StripRegionCommentsPluginOptions
  /**
   * @see https://github.com/nonzzz/vite-bundle-analyzer
   */
  analyzer?: boolean | AnalyzerPluginOptions
}
interface ModuleSideEffectsRule {
  test?: RegExp
  external?: boolean
  sideEffects: boolean
}

export type RolldownOptionsUcode = RolldownOptionsUcodeBase & Omit<RolldownOptions, keyof RolldownOptionsUcodeBase>

export function defineConfigUcode(options: RolldownOptionsUcode): RolldownOptions
export function defineConfigUcode(options: RolldownOptionsUcode[]): RolldownOptions[]
export function defineConfigUcode(options: MaybeArray<RolldownOptionsUcode>): MaybeArray<RolldownOptions> {
  const configs = [options].flat().map((opts) => {
    return defineConfig({
      tsconfig: true,
      moduleTypes: {
        '.uc': 'js',
        '.ucode': 'js',
      },
      ...omit(opts, objectKeysGuard<RolldownOptionsUcodeBase>()(['js2uc' /* , 'stripRegionComments' */, 'analyzer'])),

      platform: 'node',
      checks: {
        pluginTimings: false,
      },

      experimental: {
        attachDebugInfo: 'none',
      },

      treeshake: (() => {
        if (opts.treeshake === false) {
          return false
        } else {
          const ambientModulesSideEffectsOff = {
            test: AMBIENT_UCODE_MODULES_RE,
            sideEffects: false,
          } satisfies ModuleSideEffectsRule

          const optsTreeshake = typeof opts.treeshake === 'boolean' ? {} : (opts.treeshake ?? {})

          const moduleSideEffects = (() => {
            const { moduleSideEffects } = optsTreeshake

            if (typeof moduleSideEffects === 'undefined' || moduleSideEffects === true) {
              return [ambientModulesSideEffectsOff]
            }

            if (Array.isArray(moduleSideEffects) && typeof moduleSideEffects[0] !== 'string') {
              return [...moduleSideEffects, ambientModulesSideEffectsOff]
            }

            return moduleSideEffects
          })()

          return {
            ...optsTreeshake,
            moduleSideEffects,
          }
        }
      })(),

      output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
        minify: 'dce-only',
        minifyInternalExports: false,
        // sourcemap: 'hidden',
        sourcemap: false,
        ...output,
        // strictExecutionOrder: true,
        esModule: false,
        polyfillRequire: false,
        externalLiveBindings: false,
        generatedCode: {
          ...output.generatedCode,
          symbols: false,
        },
        dir: output.dir || (isNullable(output.file) ? DEFAULT_OUTPUT_DIR : undefined),
      })),

      plugins: [
        opts.analyzer && unstableRolldownAdapter(analyzer(typeof opts.analyzer === 'boolean' ? {} : opts.analyzer)),

        js2uc(opts.js2uc ?? {}),

        ...[opts.plugins].flat(),

        // (opts.stripRegionComments ?? true) &&
        //   stripRegionComments(typeof opts.stripRegionComments === 'boolean' ? {} : opts.stripRegionComments),
      ],
    })
  })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
