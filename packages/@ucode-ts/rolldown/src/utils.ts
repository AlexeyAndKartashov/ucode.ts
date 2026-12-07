/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybeArray } from '@aak-core/types'
import type { OutputOptions } from 'rolldown'
import { isNonNullable } from '@aak-core/_'

// import type { Options as DtsOptions } from 'rolldown-plugin-dts'

export function getOutputAsNonEmptyArray(output?: MaybeArray<OutputOptions>): OutputOptions[] {
  const outputs = Array.isArray(output) ? output : [output].filter(isNonNullable)

  !outputs.length && outputs.push({})

  return outputs
}

// export function getDtsOptions(options?: DtsOptions | boolean): DtsOptions {
//   return {
//     sourcemap: false,
//     parallel: true,
//     oxc: true,
//     ...(typeof options === 'boolean' ? {} : options),
//   }
// }
