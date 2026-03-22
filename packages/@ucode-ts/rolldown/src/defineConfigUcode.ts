import type { MaybeArray } from '@aak-core/types'
import { guardObjectKeys, isNullable } from '@aak-core/_'
import { omit } from 'remeda'
import { defineConfig, type RolldownOptions } from 'rolldown'
import { js2uc, type Js2UcPluginOptions } from 'rolldown-plugin-js2uc'
import { stripRegionComments, type StripRegionCommentsPluginOptions } from 'rolldown-plugin-strip-region-comments'
import { getOutputAsNonEmptyArray } from './utils.ts'

/**
 * Program - esm without dts
 * ProgramRequirable - cjs without dts
 * LibRequirable - cjs with dts
 * LibModule - esm with dts
 */

const DEFAULT_OUTPUT_DIR = 'dist'

export type RolldownOptionsUcodeBase = {
  js2uc?: Js2UcPluginOptions
  /** @default true */
  stripRegionComments?: boolean | StripRegionCommentsPluginOptions
}

export type RolldownOptionsUcode = RolldownOptionsUcodeBase & Omit<RolldownOptions, keyof RolldownOptionsUcodeBase>

export function defineConfigUcode(options: RolldownOptionsUcode): RolldownOptions
export function defineConfigUcode(options: RolldownOptionsUcode[]): RolldownOptions[]
export function defineConfigUcode(options: MaybeArray<RolldownOptionsUcode>): MaybeArray<RolldownOptions> {
  const configs = [options].flat().map((opts) => {
    return defineConfig({
      tsconfig: true,
      treeshake: true,
      moduleTypes: {
        '.uc': 'js',
        '.ucode': 'js',
      },
      ...omit(opts, guardObjectKeys<RolldownOptionsUcodeBase>(['js2uc'])),

      platform: 'node',

      output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
        minify: 'dce-only',
        minifyInternalExports: false,
        sourcemap: 'hidden',
        // strictExecutionOrder: true,
        ...output,
        esModule: false,
        comments: false,
        polyfillRequire: false,
        externalLiveBindings: false,
        generatedCode: {
          ...output.generatedCode,
          symbols: false,
        },
        dir: output.dir || (isNullable(output.file) ? DEFAULT_OUTPUT_DIR : undefined),
      })),

      plugins: [
        js2uc(opts.js2uc ?? {}),

        ...[opts.plugins].flat(),

        (opts.stripRegionComments ?? true) &&
          stripRegionComments(typeof opts.stripRegionComments === 'boolean' ? {} : opts.stripRegionComments),
      ],
    })
  })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
