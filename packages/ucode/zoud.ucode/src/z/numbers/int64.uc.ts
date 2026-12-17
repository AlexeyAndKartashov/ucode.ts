/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isInt64, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { _check, _in, _out, createIssue } from '../core/core.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const int64Name = 'int64'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [int64Name]: ZoudInt64
  }
  interface ZoudIssues {
    NUMBER_INVALID_INT64: null
  }
}

export interface ZoudInt64 extends Omit<ZoudNumber<Int64>, 'name'> {
  readonly name: typeof int64Name
}

let prototype: ReturnType<typeof getInt64Proto>

function getInt64Proto() {
  return partialPrototypeOf<ZoudInt64>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _in | typeof _out>)({
    [_in]: null as unknown as Int32,
    [_out]: null as unknown as Int32,

    [_check](ctx) {
      const { value } = ctx
      isInt64(value) || ctx.addIssue(createIssue('NUMBER_INVALID_INT64', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function int64(): ZoudInt64 {
  prototype ??= getInt64Proto()

  return setPrototypeOf<ZoudInt64>()(prototype)({ name: int64Name })
}
