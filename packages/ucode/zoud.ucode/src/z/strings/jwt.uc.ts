/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { JSON, atob, isPlainObject } from 'loudash.ucode'
import { stringFormat } from './stringFormat.ts'

export type JWTAlgorithm =
  | 'HS256'
  | 'HS384'
  | 'HS512'
  | 'RS256'
  | 'RS384'
  | 'RS512'
  | 'ES256'
  | 'ES384'
  | 'ES512'
  | 'PS256'
  | 'PS384'
  | 'PS512'
  | 'EdDSA'
  | (string & {})

function isValidJWT(token: string, algorithm: JWTAlgorithm | null = null): boolean {
  try {
    const tokensParts = split(token, '.')
    if (length(tokensParts) !== 3) return false
    const [header] = tokensParts
    if (!header) return false
    const parsedHeader = JSON.parse(atob(header))
    if (!isPlainObject(parsedHeader)) return false
    if ('typ' in parsedHeader && parsedHeader['typ'] !== 'JWT') return false
    if (!parsedHeader['alg']) return false
    if (algorithm && (!('alg' in parsedHeader) || parsedHeader['alg'] !== algorithm)) return false
    return true
  } catch {
    return false
  }
}

/* @__NO_SIDE_EFFECTS__ */
export function jwt(opts?: { alg?: JWTAlgorithm | null | undefined }) {
  return stringFormat('jwt', (arg) => isValidJWT(arg, opts?.alg ?? null))
}
