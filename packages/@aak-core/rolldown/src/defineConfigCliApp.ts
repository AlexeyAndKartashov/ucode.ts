import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import { guardObjectKeys, isNonNullable } from '@aak-core/_'
import type { InputOption, RolldownOptions } from 'rolldown'
import shebang, { type ShebangOptions } from 'rollup-plugin-shebang-bin'
import { omit } from 'remeda'
import { defineConfigNodePkg, type RolldownNodePkgOptionsBase } from './defineConfigNodePkg.ts'

const DEFAULT_INPUT_CLI = 'src/cli.ts'

export type RolldownCliAppOptionsBase = {
  input?:
    | string
    | {
        cli: string
        [entry: string]: string
      }
  shebang?: false | ShebangOptions | null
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
        ...omit(opts, guardObjectKeys<RolldownCliAppOptionsBase>(['input', 'shebang'])),

        input,

        plugins: [
          opts.shebang !== false &&
            shebang({
              include: cliEntry,
              preserve: false,
              shebang: '#!/usr/bin/env node',
              ...opts.shebang,
            }),

          ...[opts.plugins].flat(),
        ],
      })
    })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
