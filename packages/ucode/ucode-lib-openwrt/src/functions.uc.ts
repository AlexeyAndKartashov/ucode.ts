// `/lib/functions/sh`
import type { Maybe } from '@ucode-ts/types'
import { type Cidr4, type Cidr4Pool, type Cidr4Raw, calculateCidr4Pool } from 'ucode-lib-addr'
import { forEach, joinNonEmpty, parseInt } from 'ucode-lib-loudash'

export * from './functions/board.uc.ts'
export * from './functions/groups.uc.ts'
export * from './functions/leds.uc.ts'
export * from './functions/network.uc.ts'
export * from './functions/storage.uc.ts'
export * from './functions/sys.uc.ts'
export * from './functions/system.uc.ts'
export * from './functions/users.uc.ts'

/**
 * xor multiple hex values of the same length
 */
export function xor(first: string, ...others: string[]): string {
  const retlen = length(first)
  let ret = parseInt(first, 16)

  forEach(others, (val) => {
    ret = ret ^ parseInt(val, 16)
  })

  // %0${len}x returns hex with needed length and leading zeros
  return sprintf(`%0${retlen}x`, ret)
}

export function data2bin(data: string): string {
  const len = length(data)
  let result = ''

  for (let i = 0; i < len; i += 2) {
    const hexByte = substr(data, i, 2)
    const code = parseInt(hexByte, 16)
    result += chr(code)
  }

  return result
}

/**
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
