/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export * as z from './z.uc.ts'
export type { ParseResult, ParseResultSuccess, ParseResultError, Issue, Ctx } from './z/core/core.uc.ts'
export { isZoudType, type ZoudType } from './z/core/type.uc.ts'
export { whenIsArray, whenIsNumber, whenIsPlainObject, whenIsString } from './z/utils/whens.uc.ts'
export { getterGet, type MaybeGetter, type GetterGet } from './z/utils/getter.uc.ts'
