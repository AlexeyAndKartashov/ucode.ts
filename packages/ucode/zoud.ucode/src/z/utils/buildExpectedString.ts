/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { getterGet } from 'zoud.ucode'
import * as z from '../../z.uc.ts'
import { type RequiredExpected, type ZoudCore, _schema, _values } from '../core/core.uc.ts'
import { _options } from '../core/intersection.uc.ts'
import { _from } from '../core/pipe.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from '../core/type.uc.ts'
import { _target } from '../preprocess.uc.ts'

export function buildExpected(schema: ZoudCore): RequiredExpected {
  assert(isZoudType(schema), invalidZoudTypeMsg())

  const s = schema as z.ZoudType

  const vals = getterGet(s[_values], s)
  if (vals) return vals

  switch (s.name) {
    case 'intersection':
      return { [s.name]: map(s[_options], buildExpected) as string[] }

    case 'union':
    case 'discriminatedUnion':
    case 'xor':
      return { [s.name]: map(s.options, buildExpected) as string[] }

    case 'array':
      return { [s.name]: buildExpected(s.element) }

    case 'custom':
    case 'preprocess':
      return { [s.name]: 'unknown' }

    case 'pipe':
      return { [s.name]: buildExpected(s[_from]) }

    case 'literal':
      return [...s.values]

    case 'enum':
      return [...s.options]

    case 'stringFormat':
      return s.format

    default:
      return s.name
  }
}
