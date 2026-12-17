/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe } from 'loudash.ucode/types'
import { type Cidr4, type Cidr4Pool, type Cidr4Raw, calculateCidr4Pool } from 'address.ucode'
import { readfile } from 'fs'
import { findMap, includes, isEmpty, isNaN, isNonEmpty } from 'loudash.ucode'
import { forEach, joinNonEmpty, parseInt } from 'loudash.ucode'
import { exec } from 'system.ucode'

/**
 * `xor`
 *
 * xor multiple hex values of the same length
 */
export function xor(first: string, ...others: string[]): string {
  const retlen = length(first)
  let ret = parseInt(first, 16)
  assert(!isNaN(ret))

  forEach(others, (val) => {
    const valInt = parseInt(val, 16)
    assert(!isNaN(valInt))

    ret = (ret ^ valInt) as Int
  })

  // %0${len}x returns hex with needed length and leading zeros
  return sprintf(`%0${retlen}x`, ret)
}

/** `data_2bin` */
export function data2bin(data: string): string {
  const len = length(data)
  let result = ''

  for (let i = 0; i < len; i += 2) {
    const hexByte = substr(data, i, 2)
    const code = parseInt(hexByte, 16)
    assert(!isNaN(code))

    result += chr(code)
  }

  return result
}

/**
 * `data_2xor_val`
 *
 * Split hex-string to groups of 4 characters
 */
export function data2xorVal(data: string): string {
  const len = length(data)
  const chunks: string[] = []

  for (let i = 0; i < len; i += 4) {
    push(chunks, substr(data, i, 4))
  }

  return joinNonEmpty(chunks, ' ')
}

/** `ipcalc` */
export function ipcalc<T extends Maybe<undefined | Cidr4Raw>>(
  ip: T,
  offset: number,
  limit: number,
): T extends null | undefined ? null
: T extends Cidr4 ? Cidr4Pool
: Maybe<Cidr4Pool>
export function ipcalc(ip: Maybe<undefined | Cidr4Raw>, offset: number, limit: number): Maybe<Cidr4Pool> {
  return calculateCidr4Pool(ip, offset, limit)
}

export function getInstRoot(): string {
  return getenv('IPKG_INSTROOT') ?? ''
}

export function withSystemLock<T>(lockName: string, cb: () => T): T {
  if (isNonEmpty(getInstRoot())) {
    return cb()
  }

  const lockPath = includes(lockName, '/') ? lockName : `/var/lock/${lockName}`

  exec(['lock', lockPath])

  try {
    return cb()
  } finally {
    exec(['lock', '-u', lockPath])
  }
}

/** `cmdline_get_var` */
export function getCmdlineVar(name: string): Maybe<string> {
  const cmdline = readfile('/proc/cmdline')
  if (isEmpty(cmdline)) return null

  const val = findMap(split(trim(cmdline), /[[:space:]]+/), (item) => {
    if (index(item, `${name}=`) === 0) {
      const val = substr(item, length(name) + 1)
      return val ? val : null
    }
    return null
  })

  return val

  // const re = regexp(`(^|[[:space:]])${name}(=([^[:space:]]+))?($|[[:space:]])`)
  // const matched = match(cmdline, re)?.[3]

  // return isString(matched) ? matched : null
}
