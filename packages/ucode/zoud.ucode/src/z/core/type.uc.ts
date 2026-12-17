/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { ZoudTypes } from 'zoud.ucode'
import { isNonNullable, isPlainObject } from 'loudash.ucode'
import { _check } from './utils/symbols.uc.ts'

declare module 'zoud.ucode' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ZoudTypes {}
}

// export type RequiredExpected = keyof ZoudTypes | RequiredExpected[] | { [k in keyof ZoudTypes]: RequiredExpected }

// @ts-expect-error test unused
type _ZoudSchemaTest =
  // prettier-ignore
  SchemaTest<ZoudTypes>
type SchemaTest<T extends { [K in keyof T]: { name: K } }> = T

export type ZoudType = ZoudTypes[keyof ZoudTypes]

/* @__NO_SIDE_EFFECTS__ */
export function isZoudType(schema: unknown): schema is ZoudType {
  return isPlainObject(schema) && _check in schema
}

export function invalidZoudTypeMsg(parentName?: string | null | undefined, ...path: PropertyKey[]): string {
  let msg = 'Expected a Zoud schema'

  if (isNonNullable(parentName)) {
    msg += ` in ${parentName}`

    if (length(path)) msg += `: ${join('.', path)}`
  }

  return msg
}
