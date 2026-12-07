/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { JS2UC_IGNORE_COMMENT, JS2UC_IGNORE_COMMENT_RE } from '@ucode-ts/js2uc'

export function js2UcIgnoreToCommentsBlocks<T extends string | null>(code: T): T extends null ? null : string
export function js2UcIgnoreToCommentsBlocks(code: string | null): string | null {
  return code?.replaceAll(JS2UC_IGNORE_COMMENT_RE, `/**\n* ${JS2UC_IGNORE_COMMENT}\n*/`) ?? null
}
