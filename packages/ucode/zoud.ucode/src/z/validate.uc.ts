/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type Infer, type ZoudCore, _parse } from './core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'

export function validate<S extends ZoudCore>(schema: S, value: unknown): value is Infer<S> {
  assert(isZoudType(schema), invalidZoudTypeMsg())
  return schema.validate(value)
}
