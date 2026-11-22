/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybeArray } from '@aak-core/types'
import { isNonNullable, isNullable, objectKeysGuard } from '@aak-core/_'
import { isPlainObject, omit } from 'remeda'
import { type RolldownOptions, defineConfig } from 'rolldown'
import { type Options as DtsOptions, dts } from 'rolldown-plugin-dts'
import { type AnalyzerPluginOptions, analyzer, unstableRolldownAdapter } from 'vite-bundle-analyzer'
import { getDtsOptions, getOutputAsNonEmptyArray } from './utils.ts'

const DEFAULT_INPUT = 'src/index.ts'
const DEFAULT_OUTPUT_DIR = 'dist'

export type RolldownNodePkgOptionsBase = {
  /**
   * @see https://github.com/sxzz/rolldown-plugin-dts
   */
  dts?: boolean | DtsOptions
  /**
   * @see https://github.com/nonzzz/vite-bundle-analyzer
   */
  analyzer?: boolean | AnalyzerPluginOptions
}

export type RolldownNodePkgOptions = RolldownNodePkgOptionsBase & Omit<RolldownOptions, keyof RolldownNodePkgOptionsBase>

export function defineConfigNodePkg(options?: RolldownNodePkgOptions): RolldownOptions
export function defineConfigNodePkg(options?: RolldownNodePkgOptions[]): RolldownOptions[]
export function defineConfigNodePkg(options?: MaybeArray<RolldownNodePkgOptions>): MaybeArray<RolldownOptions> {
  const configs = [options]
    .flat()
    .filter(isNonNullable)
    .map((opts) => {
      return defineConfig({
        platform: 'node',
        tsconfig: true,
        treeshake: true,
        ...omit(opts, objectKeysGuard<RolldownNodePkgOptionsBase>()(['dts', 'analyzer'])),

        input: (() => {
          if (isPlainObject(opts.input)) {
            return Object.keys(opts.input).length ? opts.input : DEFAULT_INPUT
          }

          const inputs = [opts.input].flat().filter(isNonNullable)

          return inputs.length ? inputs : DEFAULT_INPUT
        })(),

        output: getOutputAsNonEmptyArray(opts.output).map((item) => ({
          sourcemap: true,
          minify: 'dce-only',
          comments: true,
          //     banner: `/*
          //  * Copyright 2026 John Doe
          //  * Licensed under the Apache License, Version 2.0
          //  * apache.org
          //  */`,
          ...item,
          dir: item.dir || (isNullable(item.file) ? DEFAULT_OUTPUT_DIR : undefined),
        })),

        plugins: [
          opts.analyzer && unstableRolldownAdapter(analyzer(typeof opts.analyzer === 'boolean' ? {} : opts.analyzer)),

          opts.dts && dts(getDtsOptions(opts.dts)),

          ...[opts.plugins].flat(),
        ],
      })
    })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
