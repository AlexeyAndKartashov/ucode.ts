/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type InferOut, type ParseResult, type ZoudCore, _parse } from './core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'

export function safeParse<S extends ZoudCore>(schema: S, value: unknown): ParseResult<InferOut<S>> {
  assert(isZoudType(schema), invalidZoudTypeMsg())
  return schema.safeParse(value)
}
