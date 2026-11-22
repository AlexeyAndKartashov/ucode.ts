/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * `ucode-mod-html`
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=contrib/package/ucode-mod-html/src/html.c;h=76214ec9f9067ebe36263ffb8ee5f69f87960213;hb=HEAD
 */

declare module 'html' {
  import type { Maybe, ValueOf } from '@ucode-ts/types'

  const TokenType: {
    TEXT: 0
    RAW: 1
    OPEN: 2
    ATTR: 3
    CLOSE: 4
    COMMENT: 5
    CDATA: 6
    PROCINST: 7
    EOF: 8
  }

  export const TEXT: typeof TokenType.TEXT
  export const RAW: typeof TokenType.RAW
  export const OPEN: typeof TokenType.OPEN
  export const ATTR: typeof TokenType.ATTR
  export const CLOSE: typeof TokenType.CLOSE
  export const COMMENT: typeof TokenType.COMMENT
  export const CDATA: typeof TokenType.CDATA
  export const PROCINST: typeof TokenType.PROCINST
  export const EOF: typeof TokenType.EOF

  export function tokenize(input: string, callback: (type: ValueOf<typeof TokenType>, val: string) => void): boolean

  export function striptags(input: string): string

  export function entitydecode(input: string, loose?: Maybe<boolean>): string

  export function entityencode(input: string, quote?: Maybe<boolean>): string
}
