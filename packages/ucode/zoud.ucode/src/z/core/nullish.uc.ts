/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { ZoudCore } from './core.uc.ts'
import type { ZoudNullable } from './nullable.uc.ts'
import type { ZoudOptional } from './optional.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './type.uc.ts'

export function nullish<const S extends ZoudCore>(schema: S): ZoudOptional<ZoudNullable<S>> {
  assert(isZoudType(schema), invalidZoudTypeMsg('nullish'))

  return schema.nullish() as ZoudOptional<ZoudNullable<S>>
}
