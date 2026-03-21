import type { MaybeArray } from "@aak-core/types"
import { guardObjectKeys, isNonNullable, isNullable } from "@aak-core/_"
import { defineConfig, type RolldownOptions } from "rolldown"
import { dts, type Options as DtsOptions } from 'rolldown-plugin-dts'
import { isPlainObject, omit } from "remeda"
import { getDtsOptions, getOutputAsNonEmptyArray } from "./utils.ts"

const DEFAULT_INPUT = 'src/index.ts'
const DEFAULT_OUTPUT_DIR = 'dist'

export type RolldownNodePkgOptionsBase = {
  dts?: boolean | DtsOptions
}

export type RolldownNodePkgOptions = RolldownNodePkgOptionsBase & Omit<RolldownOptions, keyof RolldownNodePkgOptionsBase>

export function defineConfigNodePkg(options?: RolldownNodePkgOptions): RolldownOptions
export function defineConfigNodePkg(options?: RolldownNodePkgOptions[]): RolldownOptions[]
export function defineConfigNodePkg(options?: MaybeArray<RolldownNodePkgOptions>): MaybeArray<RolldownOptions> {
  const configs = [options].flat().filter(isNonNullable).map(opts => {
    return defineConfig({
      platform: 'node',
      tsconfig: true,
      treeshake: true,
      ...omit(opts, guardObjectKeys<RolldownNodePkgOptionsBase>(['dts'])),

      input: (() => {
        if (isPlainObject(opts.input)) {
          return Object.keys(opts.input).length
            ? opts.input
            : DEFAULT_INPUT
        }

        const inputs = [opts.input].flat().filter(isNonNullable)

        return inputs.length
          ? inputs
          : DEFAULT_INPUT
      })(),

      output: getOutputAsNonEmptyArray(opts.output).map(item => ({
        sourcemap: true,
        minify: 'dce-only',
        comments: true,
        ...item,
        dir: item.dir || (isNullable(item.file) ? DEFAULT_OUTPUT_DIR : undefined),
      })),

      plugins: [
        opts.dts && dts(getDtsOptions(opts.dts)),

        ...[opts.plugins].flat(),
      ],
    })
  })

  return Array.isArray(options) ? configs : configs[0] ?? {}
}
