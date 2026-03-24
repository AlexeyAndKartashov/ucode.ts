import type { OutputOptions, RolldownOptions } from 'rolldown'
import shebang, { type ShebangOptions } from 'rollup-plugin-shebang-bin'
import { guardObjectKeys, isNonNullable } from '@aak-core/_'
import { isPlainObject, omit } from 'remeda'
import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import { defineConfigUcode, type RolldownOptionsUcodeBase } from './defineConfigUcode.ts'
import { getOutputAsNonEmptyArray } from './utils.ts'

export type RolldownOptionsUcodeProgramBase = {
  output?: MaybeArray<Omit<OutputOptions, 'format'>>
  /** @default true */
  shebang?: boolean | ShebangOptions
}

export type RolldownOptionsUcodeProgram = RolldownOptionsUcodeBase &
  RolldownOptionsUcodeProgramBase &
  Omit<RolldownOptions, KeyofUnion<RolldownOptionsUcodeBase | RolldownOptionsUcodeProgramBase>>

/**
 * Program - esm without dts
 */
export function defineConfigUcodeProgram(options: RolldownOptionsUcodeProgram): RolldownOptions
export function defineConfigUcodeProgram(options: RolldownOptionsUcodeProgram[]): RolldownOptions[]
export function defineConfigUcodeProgram(options: MaybeArray<RolldownOptionsUcodeProgram>): MaybeArray<RolldownOptions> {
  const configs = [options].flat().map((opts) => {
    return defineConfigUcode({
      ...omit(opts, guardObjectKeys<RolldownOptionsUcodeProgramBase>(['output', 'shebang'])),

      output: getOutputAsNonEmptyArray(opts.output).map((output) => ({
        ...output,
        format: 'esm',
      })),

      plugins: [
        (opts.shebang ?? true) &&
          shebang({
            shebang: '#!/usr/bin/env ucode',
            preserve: false,
            include: [opts.input]
              .flat()
              .filter(isNonNullable)
              .flatMap((input) => (isPlainObject(input) ? Object.values(input) : input)),

            ...(typeof opts.shebang === 'boolean' ? {} : opts.shebang),
          }),

        ...[opts.plugins].flat(),
      ],
    })
  })

  return Array.isArray(options) ? configs : (configs[0] ?? {})
}
