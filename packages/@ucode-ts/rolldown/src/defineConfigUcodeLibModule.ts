/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import type { OutputOptions, RolldownOptions } from 'rolldown'
import { objectKeysGuard } from '@aak-core/_'
import { omit } from 'es-toolkit'
// import { type Options as DtsOptions, dts } from 'rolldown-plugin-dts'
// import { type Dts4UcmPluginOptions, dts4ucm } from 'rolldown-plugin-dts4ucm'
import { type RolldownOptionsUcodeBase, defineConfigUcode } from './defineConfigUcode.ts'
import { /* getDtsOptions,  */ getOutputAsNonEmptyArray } from './utils.ts'

export type RolldownOptionsUcodeLibModuleBase = {
  output?: MaybeArray<Omit<OutputOptions, 'format'>>
  // /**
  //  * @see https://github.com/sxzz/rolldown-plugin-dts
  //  */
  // dts?: Omit<DtsOptions, 'emitDtsOnly'>
  // /** @default false */
  // dts4ucm?: boolean | Dts4UcmPluginOptions
}

export type RolldownOptionsUcodeLibModule = RolldownOptionsUcodeBase &
  RolldownOptionsUcodeLibModuleBase &
  Omit<RolldownOptions, KeyofUnion<RolldownOptionsUcodeBase | RolldownOptionsUcodeLibModuleBase>>

// /**
//  * LibModule - esm with dts
//  */
/**
 * LibModule - esm
 */
export function defineConfigUcodeLibModule(options: RolldownOptionsUcodeLibModule): RolldownOptions
export function defineConfigUcodeLibModule(options: RolldownOptionsUcodeLibModule[]): RolldownOptions[]
export function defineConfigUcodeLibModule(options: MaybeArray<RolldownOptionsUcodeLibModule>): MaybeArray<RolldownOptions> {
  const configs = [options].flat().map((opts) => {
    return defineConfigUcode({
      ...omit(opts, objectKeysGuard<RolldownOptionsUcodeLibModuleBase>()(['output' /* , 'dts', 'dts4ucm' */])),

      output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
        ...output,
        format: 'esm',
      })),

      // plugins: [
      //   dts(getDtsOptions(opts.dts)),
      //   (opts.dts4ucm ?? false) ? dts4ucm(typeof opts.dts4ucm === 'boolean' ? {} : opts.dts4ucm) : null,
      //   ...[opts.plugins],
      // ],
    })
  })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
