import type { OutputOptions, RolldownOptions } from 'rolldown'
import { guardObjectKeys } from '@aak-core/_'
import { omit } from 'remeda'
import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import { dts, type Options as DtsOptions } from 'rolldown-plugin-dts'
import { defineConfigUcode, type RolldownOptionsUcodeBase } from './defineConfigUcode.ts'
import { getDtsOptions, getOutputAsNonEmptyArray } from './utils.ts'
import { dts4ucm, type Dts4UcmPluginOptions } from 'rolldown-plugin-dts4ucm'

export type RolldownOptionsUcodeLibModuleBase = {
  output?: MaybeArray<Omit<OutputOptions, 'format'>>
  dts?: Omit<DtsOptions, 'emitDtsOnly'>
  dts4ucm?: Dts4UcmPluginOptions
}

export type RolldownOptionsUcodeLibModule = RolldownOptionsUcodeBase & RolldownOptionsUcodeLibModuleBase & Omit<RolldownOptions, KeyofUnion<RolldownOptionsUcodeBase | RolldownOptionsUcodeLibModuleBase>>

/**
 * LibModule - esm with dts
 */
export function defineConfigUcodeLibModule(options: RolldownOptionsUcodeLibModule): RolldownOptions
export function defineConfigUcodeLibModule(options: RolldownOptionsUcodeLibModule[]): RolldownOptions[]
export function defineConfigUcodeLibModule(options: MaybeArray<RolldownOptionsUcodeLibModule>): MaybeArray<RolldownOptions> {
  const configs = [options].flat().map(opts => {
    return defineConfigUcode({
      ...omit(opts, guardObjectKeys<RolldownOptionsUcodeLibModuleBase>(['output', 'dts', 'dts4ucm'])),

      output: getOutputAsNonEmptyArray(opts.output).map(output => ({
        ...output,
        format: 'esm',
      })),

      plugins: [
        dts(getDtsOptions(opts.dts)),
        dts4ucm(opts.dts4ucm),

      ...[opts.plugins],
      ],
    })
  })

  return Array.isArray(options) ? configs : configs[0] ?? {}
}
