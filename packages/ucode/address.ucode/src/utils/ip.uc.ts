/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from 'loudash.ucode/types'
import { isArray, isString, preallocArray } from 'loudash.ucode'
import { type Hostname, IP6_ARR_LENGTH, isIp4Arr } from '../index.uc.ts'

type SortResult = -1 | 0 | 1

/**
 * - `a < b` => `-1`
 * - `a === b` => `0`
 * - `a > b` => `1`
 * - `<type> a !== <type> b` => `null`
 */
export function compareIps(a: Ip4, b: Ip4): SortResult
export function compareIps(a: Ip6, b: Ip6): SortResult
export function compareIps(a: Ip4Arr, b: Ip4Arr): SortResult
export function compareIps(a: Ip6Arr, b: Ip6Arr): SortResult
export function compareIps(a: Ip | IpArr, b: Ip | IpArr): Maybe<SortResult>
export function compareIps(a: Ip | IpArr, b: Ip | IpArr): Maybe<SortResult> {
  a = isString(a) ? iptoarr(a) : a
  b = isString(b) ? iptoarr(b) : b

  if (!isArray(a) || !isArray(b) || length(a) !== length(b)) return null

  for (let i = 0, len = length(a); i < len; i++) {
    if (type(a[i]) !== 'int' || type(b[i]) !== 'int') return null
    if (a[i]! < b[i]!) return -1
    if (a[i]! > b[i]!) return 1
  }

  return 0
}

export function getIpPtr<T extends Maybe<undefined | Ip | IpArr>>(
  ip: T,
): T extends null | undefined ? null
: T extends Ip | IpArr ? Hostname
: Maybe<Hostname>
export function getIpPtr(ip: Maybe<undefined | Ip | IpArr>): Maybe<Hostname> {
  const arr = isArray(ip) ? ip : iptoarr(ip)
  if (!arr) return null

  if (isIp4Arr(arr)) {
    return (join('.', reverse([...arr])) + '.in-addr.arpa') as Hostname
  }

  const nibbles = preallocArray<number>(IP6_ARR_LENGTH * 2)
  for (let i = 15; i >= 0; i--) {
    const byte = arr[i]!
    push(nibbles, sprintf('%x', byte & 0xf))
    push(nibbles, sprintf('%x', (byte >> 4) & 0xf))
  }

  return (join('.', nibbles) + '.ip6.arpa') as Hostname
}
