import type { Brand, LiteralUnion, Maybe } from '@ucode-ts/types'
import { endsWith, isString, startsWith } from 'ucode-lib-loudash'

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
 * @see https://github.com/miguelmota/is-valid-hostname/blob/71a4e56c81d58d111de97dd05917fb8bb1158652/index.js
 */
export function isHostname(arg: Maybe<undefined | HostnameRaw>): arg is Hostname
export function isHostname(arg: unknown): arg is Hostname
export function isHostname(arg: unknown): arg is Hostname {
  if (!isString(arg)) return false

  let str = arg
  let len = length(str)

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
