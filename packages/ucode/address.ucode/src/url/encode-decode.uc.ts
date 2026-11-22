/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { toString } from 'loudash.ucode'

const URI_COMPONENT_SAFE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!~*'()"
const URI_SAFE = URI_COMPONENT_SAFE + ';,/?:@&=+$#'
const URI_RESERVED_HEX: Record<string, true> = {
  '3B': true, // ;
  '2C': true, // ,
  '2F': true, // /
  '3F': true, // ?
  '3A': true, // :
  '40': true, // @
  '26': true, // &
  '3D': true, // =
  '2B': true, // +
  '24': true, // $
  '23': true, // #
}

const COMPONENT_SAFE_MAP: Record<number, true> = {}
for (let i = 0, len = length(URI_COMPONENT_SAFE); i < len; i++) {
  COMPONENT_SAFE_MAP[ord(URI_COMPONENT_SAFE, i)!] = true
}

const URI_SAFE_MAP: Record<number, true> = {}
for (let i = 0, len = length(URI_SAFE); i < len; i++) {
  URI_SAFE_MAP[ord(URI_SAFE, i)!] = true
}

const hexRe = /%([0-9a-fA-F]{2})/g

export function encodeURIComponent(str: unknown): string {
  const s = toString(str)
  let res = ''
  for (let i = 0, len = length(s); i < len; i++) {
    const c = ord(s, i)
    if (c === null) continue
    res += COMPONENT_SAFE_MAP[c] ? chr(c) : sprintf('%%%02X', c)
  }
  return res
}

export function decodeURIComponent(str: unknown): string {
  return replace(toString(str), hexRe, (_, hexStr) => chr(hex(hexStr!)))
}

export function encodeURI(str: unknown): string {
  const s = toString(str)
  let res = ''
  for (let i = 0, len = length(s); i < len; i++) {
    const c = ord(s, i)
    if (c === null) continue
    res += URI_SAFE_MAP[c] ? chr(c) : sprintf('%%%02X', c)
  }
  return res
}

export function decodeURI(str: unknown): string {
  return replace(toString(str), hexRe, (full, hexStr) => {
    const upper = uc(hexStr!)
    return URI_RESERVED_HEX[upper] ? full : chr(hex(upper))
  })
}

const hexSpaceRe = /%20/g
export function encodeSearchParam(str: unknown): string {
  return replace(encodeURIComponent(str), hexSpaceRe, '+')
}

const hexPlusRe = /\+/g
export function decodeSearchParam(str: unknown): string {
  return decodeURIComponent(replace(toString(str), hexPlusRe, ' '))
}
