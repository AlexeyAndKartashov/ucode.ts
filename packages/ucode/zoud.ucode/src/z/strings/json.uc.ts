/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type ZoudArray, array } from '../arrays/array.uc.ts'
import { type ZoudBoolean, boolean } from '../boolean.uc.ts'
import { type ZoudUnion, union } from '../core/union.uc.ts'
import { type ZoudLazy, lazy } from '../lazy.uc.ts'
import { type ZoudNull, _null } from '../null.uc.ts'
import { type ZoudNumber, number } from '../numbers/number.uc.ts'
import { type ZoudRecord, record } from '../objects/record.uc.ts'
import { type ZoudString, string } from './string.uc.ts'

export type ZoudJson = ZoudLazy<
  ZoudUnion<[ZoudString, ZoudNumber, ZoudBoolean, ZoudNull, ZoudArray<ZoudJson>, ZoudRecord<ZoudString, ZoudJson>]>
>

/* @__NO_SIDE_EFFECTS__ */
export function json(): ZoudJson {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const jsonSchema: any = lazy(() => {
    return union([string(), number(), boolean(), _null(), array(jsonSchema), record(string(), jsonSchema)])
  })
  return jsonSchema
}
