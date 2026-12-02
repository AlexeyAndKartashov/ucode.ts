/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import type { OutputOptions, RolldownOptions } from 'rolldown'
import { objectKeysGuard } from '@aak-core/_'
import { omit } from 'es-toolkit'
import { type RolldownOptionsUcodeBase, defineConfigUcode } from './defineConfigUcode.ts'
import { getOutputAsNonEmptyArray } from './utils.ts'

export type RolldownOptionsUcodeProgramRequirableBase = {
  output?: MaybeArray<Omit<OutputOptions, 'format'>>
}

export type RolldownOptionsUcodeProgramRequirable = RolldownOptionsUcodeBase &
  RolldownOptionsUcodeProgramRequirableBase &
  Omit<RolldownOptions, KeyofUnion<RolldownOptionsUcodeBase | RolldownOptionsUcodeProgramRequirableBase>>

/**
 * ProgramRequirable - cjs without dts
 */
export function defineConfigUcodeProgramRequirable(options: RolldownOptionsUcodeProgramRequirable): RolldownOptions
export function defineConfigUcodeProgramRequirable(options: RolldownOptionsUcodeProgramRequirable[]): RolldownOptions[]
export function defineConfigUcodeProgramRequirable(
  options: MaybeArray<RolldownOptionsUcodeProgramRequirable>,
): MaybeArray<RolldownOptions> {
  const configs = [options].flat().map((opts) => {
    return defineConfigUcode({
      ...omit(opts, objectKeysGuard<RolldownOptionsUcodeProgramRequirableBase>()(['output'])),

      output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
        ...output,
        format: 'cjs',
        exports: 'default',
      })),
    })
  })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
