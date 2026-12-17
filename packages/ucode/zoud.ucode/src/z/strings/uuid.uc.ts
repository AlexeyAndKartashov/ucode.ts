/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { regexes } from '../regexes/index.uc.ts'
import { stringFormat } from './stringFormat.ts'

type UuidVersion = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

const versionMap: { [k in UuidVersion as `v${k}`]: k } = {
  v1: 1,
  v2: 2,
  v3: 3,
  v4: 4,
  v5: 5,
  v6: 6,
  v7: 7,
  v8: 8,
}

/* @__NO_SIDE_EFFECTS__ */
export function uuid(opts?: { version?: keyof typeof versionMap | null | undefined } | null | undefined) {
  const version = opts?.version

  let v: UuidVersion | null = null
  if (version) {
    v = versionMap[version] ?? null
    assert(v, `Invalid UUID version: ${version}`)
  }

  const pattern = v ? regexes.getUuid(v) : regexes.getUuid()
  return stringFormat('uuid', pattern)
}

/* @__NO_SIDE_EFFECTS__ */
export function uuid4() {
  return uuid({ version: 'v4' })
}

/* @__NO_SIDE_EFFECTS__ */
export function uuid6() {
  return uuid({ version: 'v6' })
}

/* @__NO_SIDE_EFFECTS__ */
export function uuid7() {
  return uuid({ version: 'v7' })
}
