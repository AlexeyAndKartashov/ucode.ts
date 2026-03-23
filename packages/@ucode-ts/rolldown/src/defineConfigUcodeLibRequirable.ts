import type { OutputOptions, RolldownOptions } from 'rolldown'
import { guardObjectKeys } from '@aak-core/_'
import { omit } from 'remeda'
import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import { defineConfigUcode, type RolldownOptionsUcodeBase } from './defineConfigUcode.ts'
import { getDtsOptions, getOutputAsNonEmptyArray } from './utils.ts'
import { dts, type Options as DtsOptions } from 'rolldown-plugin-dts'
import { dts4ucm, type Dts4UcmPluginOptions } from 'rolldown-plugin-dts4ucm'

export type RolldownOptionsUcodeLibRequirableBase = {
  output?: MaybeArray<Omit<OutputOptions, 'format'>>
  dts?: Omit<DtsOptions, 'emitDtsOnly'>
  /** @default false */
  dts4ucm?: boolean | Dts4UcmPluginOptions
}

export type RolldownOptionsUcodeLibRequirable = RolldownOptionsUcodeBase &
  RolldownOptionsUcodeLibRequirableBase &
  Omit<RolldownOptions, KeyofUnion<RolldownOptionsUcodeBase | RolldownOptionsUcodeLibRequirableBase>>

/**
 * LibRequirable - cjs with dts
 */
export function defineConfigUcodeLibRequirable(options: MaybeArray<RolldownOptionsUcodeLibRequirable>): RolldownOptions[] {
  return [options].flat().flatMap((opts) => {
    // https://github.com/sxzz/rolldown-plugin-dts#single-build-for-esm
    // https://github.com/sxzz/rolldown-plugin-dts#emitdtsonly

    return [null, null].map((_, idx) => {
      const isCjs = idx === 0

      // prettier-ignore
      const dtsPlugins = isCjs
        ? []
        : [
            dts({
              ...getDtsOptions(opts.dts),
              emitDtsOnly: true,
            }),
            (opts.dts4ucm ?? false) ? dts4ucm(typeof opts.dts4ucm === 'boolean' ? {} : opts.dts4ucm) : null,
          ]

      return defineConfigUcode({
        ...omit(opts, guardObjectKeys<RolldownOptionsUcodeLibRequirableBase>(['output', 'dts', 'dts4ucm'])),

        output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
          ...output,
          format: isCjs ? 'cjs' : 'esm',
        })),

        plugins: [...dtsPlugins, ...[opts.plugins].flat()],
      })
    })
  })
}
