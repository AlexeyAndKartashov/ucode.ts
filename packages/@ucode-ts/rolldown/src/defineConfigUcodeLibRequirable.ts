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
import { /* getDtsOptions, */ getOutputAsNonEmptyArray } from './utils.ts'

export type RolldownOptionsUcodeLibRequirableBase = {
  output?: MaybeArray<Omit<OutputOptions, 'format'>>
  // /**
  //  * @see https://github.com/sxzz/rolldown-plugin-dts
  //  */
  // dts?: Omit<DtsOptions, 'emitDtsOnly'>
  // /** @default false */
  // dts4ucm?: boolean | Dts4UcmPluginOptions
}

// prettier-ignore
export type RolldownOptionsUcodeLibRequirable =
  & RolldownOptionsUcodeBase
  & RolldownOptionsUcodeLibRequirableBase
  & Omit<RolldownOptions, KeyofUnion<RolldownOptionsUcodeBase | RolldownOptionsUcodeLibRequirableBase>>

// /**
//  * LibRequirable - cjs with dts
//  */
// export function defineConfigUcodeLibRequirable(options: MaybeArray<RolldownOptionsUcodeLibRequirable>): RolldownOptions[] {
/**
 * LibRequirable - cjs
 */
export function defineConfigUcodeLibRequirable(options: RolldownOptionsUcodeLibRequirable): RolldownOptions
export function defineConfigUcodeLibRequirable(options: RolldownOptionsUcodeLibRequirable[]): RolldownOptions[]
export function defineConfigUcodeLibRequirable(options: MaybeArray<RolldownOptionsUcodeLibRequirable>): MaybeArray<RolldownOptions> {
  const configs = [options].flat().flatMap((opts) => {
    return defineConfigUcode({
      ...omit(opts, objectKeysGuard<RolldownOptionsUcodeLibRequirableBase>()(['output' /* , 'dts', 'dts4ucm' */])),

      output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
        ...output,
        format: 'cjs',
        exports: 'named',
      })),
    })

    // // https://github.com/sxzz/rolldown-plugin-dts#single-build-for-esm
    // // https://github.com/sxzz/rolldown-plugin-dts#emitdtsonly

    // return [null, null].map((_, idx) => {
    //   const isCjs = idx === 0

    //   // prettier-ignore
    //   const dtsPlugins = isCjs
    //     ? []
    //     : [
    //         dts({
    //           ...getDtsOptions(opts.dts),
    //           emitDtsOnly: true,
    //         }),
    //         (opts.dts4ucm ?? false) ? dts4ucm(typeof opts.dts4ucm === 'boolean' ? {} : opts.dts4ucm) : null,
    //       ]

    //   return defineConfigUcode({
    //     ...omit(opts, objectKeysGuard<RolldownOptionsUcodeLibRequirableBase>()(['output', 'dts', 'dts4ucm'])),

    //     output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
    //       ...output,
    //       format: isCjs ? 'cjs' : 'esm',
    //     })),

    //     plugins: [...dtsPlugins, ...[opts.plugins].flat()],
    //   })
    // })
  })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
