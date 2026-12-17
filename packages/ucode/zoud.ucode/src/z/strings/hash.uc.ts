/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import {
  md5_base64,
  md5_base64url,
  md5_hex,
  sha1_base64,
  sha1_base64url,
  sha1_hex,
  sha256_base64,
  sha256_base64url,
  sha256_hex,
  sha384_base64,
  sha384_base64url,
  sha384_hex,
  sha512_base64,
  sha512_base64url,
  sha512_hex,
} from '../regexes/regexes.uc.ts'
import { type ZoudStringFormat, stringFormat } from './stringFormat.ts'

export type HashAlgorithm = 'md5' | 'sha1' | 'sha256' | 'sha384' | 'sha512'
export type HashEncoding = 'hex' | 'base64' | 'base64url'
export type HashFormat = `${HashAlgorithm}_${HashEncoding}`

const hashes = {
  md5_hex,
  md5_base64,
  md5_base64url,
  sha1_hex,
  sha1_base64,
  sha1_base64url,
  sha256_hex,
  sha256_base64,
  sha256_base64url,
  sha384_hex,
  sha384_base64,
  sha384_base64url,
  sha512_hex,
  sha512_base64,
  sha512_base64url,
} as const

/* @__NO_SIDE_EFFECTS__ */
export function hash<Alg extends HashAlgorithm, Enc extends HashEncoding>(
  alg: Alg,
  params?: {
    enc?: Enc
  },
): ZoudStringFormat<`${Alg}_${HashEncoding extends Enc ? 'hex' : Enc}`> {
  const enc = params?.enc ?? 'hex'
  const format = `${alg}_${enc}` as const
  const regex = hashes[format as keyof typeof hashes] as RegExp
  if (!regex) die(`Unrecognized hash format: ${format}`)

  return stringFormat(format, regex) as ZoudStringFormat<`${Alg}_${HashEncoding extends Enc ? 'hex' : Enc}`>
}
