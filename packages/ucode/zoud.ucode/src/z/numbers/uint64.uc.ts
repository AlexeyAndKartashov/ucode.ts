/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isUInt64, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { _check, _in, _out, createIssue } from '../core/core.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const uint64Name = 'uint64'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [uint64Name]: ZoudUInt64
  }
  interface ZoudIssues {
    NUMBER_INVALID_UINT64: null
  }
}

export interface ZoudUInt64 extends Omit<ZoudNumber<UInt64>, 'name'> {
  readonly name: typeof uint64Name
}

let prototype: ReturnType<typeof getInt64Proto>

function getInt64Proto() {
  return partialPrototypeOf<ZoudUInt64>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _in | typeof _out>)({
    [_in]: null as unknown as UInt64,
    [_out]: null as unknown as UInt64,

    [_check](ctx) {
      const { value } = ctx
      isUInt64(value) || ctx.addIssue(createIssue('NUMBER_INVALID_UINT64', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function uint64(): ZoudUInt64 {
  prototype ??= getInt64Proto()

  return setPrototypeOf<ZoudUInt64>()(prototype)({ name: uint64Name })
}
