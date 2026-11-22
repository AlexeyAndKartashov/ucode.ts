/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { KeyofUnion, MaybeArray } from '@aak-core/types'
import type { OutputOptions, RolldownOptions } from 'rolldown'
import { isNonNullable, objectKeysGuard } from '@aak-core/_'
import { isPlainObject, omit } from 'es-toolkit'
import shebang, { type ShebangOptions } from 'rollup-plugin-shebang-bin'
import { type RolldownOptionsUcodeBase, defineConfigUcode } from './defineConfigUcode.ts'
import { getOutputAsNonEmptyArray } from './utils.ts'

export type RolldownOptionsUcodeProgramBase = {
  output?: MaybeArray<Omit<OutputOptions, 'format'>>
  /**
   * @default true
   * @see https://github.com/prantlf/rollup-plugin-shebang-bin
   */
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
      ...omit(opts, objectKeysGuard<RolldownOptionsUcodeProgramBase>()(['output', 'shebang'])),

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
