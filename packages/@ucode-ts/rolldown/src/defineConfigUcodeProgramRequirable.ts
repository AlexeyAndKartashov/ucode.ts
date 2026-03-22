import type { OutputOptions, RolldownOptions } from 'rolldown'
import { guardObjectKeys } from '@aak-core/_'
import { omit } from 'remeda'
import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import { defineConfigUcode, type RolldownOptionsUcodeBase } from './defineConfigUcode.ts'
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
      ...omit(opts, guardObjectKeys<RolldownOptionsUcodeProgramRequirableBase>(['output'])),

      output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
        ...output,
        format: 'cjs',
      })),
    })
  })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
