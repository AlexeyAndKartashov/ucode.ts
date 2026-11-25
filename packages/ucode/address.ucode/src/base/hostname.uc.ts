/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Brand, LiteralUnion, Maybe } from 'loudash.ucode/types'
import { endsWith, isString, startsWith } from 'loudash.ucode'

/**
 * Hostname
 */

// types

export type HostnameExample = 'localhost' | 'host.name'
export type HostnameRaw = LiteralUnion<HostnameExample>

export type Hostname = Brand<string, 'Hostname'>

// guards

const HOSTNAME_VALID_CHARS_RE = /^([a-zA-Z0-9-.]+)$/

/**
 * Validate hostname in JavaScript based on RFC-1123
 *
 * @see https://github.com/miguelmota/is-valid-hostname/blob/71a4e56c81d58d111de97dd05917fb8bb1158652/index.js
 * @see https://stackoverflow.com/questions/106179/regular-expression-to-match-dns-hostname-or-ip-address
 *
 */
export function isHostname(arg: Maybe<undefined | HostnameRaw>): arg is Hostname
export function isHostname(arg: unknown): arg is Hostname
export function isHostname(arg: unknown): arg is Hostname {
  // /^(?=.{1,253}\.?$)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[-0-9a-zA-Z]{0,61}[0-9a-zA-Z])?)*\.?$/

  if (!isString(arg)) return false

  let str = arg
  const len = length(str)

  if (!len) return false

  if (endsWith(str, '.')) {
    str = substr(str, 0, len - 1)
  }

  if (length(str) > 253) return false

  for (const label of split(str, '.')) {
    const len = length(label)
    if (!len || len > 63 || startsWith(label, '-') || endsWith(label, '-') || !match(label, HOSTNAME_VALID_CHARS_RE)) {
      return false
    }
  }

  return true
}
