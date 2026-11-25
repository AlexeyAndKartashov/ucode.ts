/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import type { TLiteral, Writeable } from 'loudash.ucode/types'
import type { UNDEFINED } from './consts.uc.ts'
import type { Issue } from './issue.uc.ts'
import type { _out } from './symbols.uc.ts'

export type ParseResult<D = unknown, E extends ValidationError = ValidationError> = ParseResultSuccess<D> | ParseResultError<E>

export type ParseResultSuccess<D> = {
  success: true
  data: D
}

export type ParseResultError<E extends ValidationError> = {
  success: false
  issues: E
}

export type ValidationError = Issue[]

export type SchemaLiteralValue = TLiteral | typeof UNDEFINED
export type SchemaLiteralValues = Array<SchemaLiteralValue>
export type SchemaPropValues = Record<PropertyKey, Writeable<SchemaLiteralValues>>
