/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import type { InputOption, RolldownOptions } from 'rolldown'
import { isNonNullable, objectKeysGuard } from '@aak-core/_'
import { omit } from 'remeda'
import shebang, { type ShebangOptions } from 'rollup-plugin-shebang-bin'
import { type RolldownNodePkgOptionsBase, defineConfigNodePkg } from './defineConfigNodePkg.ts'

const DEFAULT_INPUT_CLI = 'src/cli.ts'

export type RolldownCliAppOptionsBase = {
  input?:
    | string
    | {
        cli: string
        [entry: string]: string
      }
  /**
   * @see https://github.com/prantlf/rollup-plugin-shebang-bin
   */
  shebang?: boolean | ShebangOptions
}

export type RolldownCliAppOptions = RolldownNodePkgOptionsBase &
  RolldownCliAppOptionsBase &
  Omit<RolldownOptions, KeyofUnion<RolldownNodePkgOptionsBase | RolldownCliAppOptionsBase>>

export function defineConfigCliApp(options?: RolldownCliAppOptions): RolldownOptions
export function defineConfigCliApp(options?: RolldownCliAppOptions[]): RolldownOptions[]
export function defineConfigCliApp(options?: MaybeArray<RolldownCliAppOptions>): MaybeArray<RolldownOptions> {
  const configs = [options]
    .flat()
    .filter(isNonNullable)
    .map((opts) => {
      const input = (() => {
        if (typeof opts.input === 'string') {
          return opts.input || DEFAULT_INPUT_CLI
        }

        return {
          cli: opts.input?.cli || DEFAULT_INPUT_CLI,
          ...opts.input,
        } satisfies InputOption
      })()

      // prettier-ignore
      const cliEntry = typeof input === 'string'
      ? input
      : input.cli

      return defineConfigNodePkg({
        ...omit(opts, objectKeysGuard<RolldownCliAppOptionsBase>()(['input', 'shebang'])),

        input,

        plugins: [
          opts.shebang &&
            shebang({
              include: cliEntry,
              preserve: false,
              shebang: '#!/usr/bin/env node',
              ...(typeof opts.shebang === 'boolean' ? {} : opts.shebang),
            }),

          ...[opts.plugins].flat(),
        ],
      })
    })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
