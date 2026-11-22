/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type InferOut, type ZoudCore, _parse } from './core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'

export function parse<S extends ZoudCore>(schema: S, value: unknown): InferOut<S> {
  assert(isZoudType(schema), invalidZoudTypeMsg())
  return schema.parse(value)
}
