/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isInt32, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { _check, _in, _out, createIssue } from '../core/core.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const int32Name = 'int32'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [int32Name]: ZoudInt32
  }
  interface ZoudIssues {
    NUMBER_INVALID_INT32: null
  }
}

export interface ZoudInt32 extends Omit<ZoudNumber<Int32>, 'name'> {
  readonly name: typeof int32Name
}

let prototype: ReturnType<typeof getInt32Proto>

function getInt32Proto() {
  return partialPrototypeOf<ZoudInt32>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _in | typeof _out>)({
    [_in]: null as unknown as Int32,
    [_out]: null as unknown as Int32,

    [_check](ctx) {
      const { value } = ctx
      isInt32(value) || ctx.addIssue(createIssue('NUMBER_INVALID_INT32', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function int32(): ZoudInt32 {
  prototype ??= getInt32Proto()

  return setPrototypeOf<ZoudInt32>()(prototype)({ name: int32Name })
}
