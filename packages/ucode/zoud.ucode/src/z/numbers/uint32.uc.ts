/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isUInt32, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { _check, _in, _out, createIssue } from '../core/core.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const uint32Name = 'uint32'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [uint32Name]: ZoudUInt32
  }
  interface ZoudIssues {
    NUMBER_INVALID_UINT32: null
  }
}

export interface ZoudUInt32 extends Omit<ZoudNumber<UInt32>, 'name'> {
  readonly name: typeof uint32Name
}

let prototype: ReturnType<typeof getUInt32Proto>

function getUInt32Proto() {
  return partialPrototypeOf<ZoudUInt32>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _in | typeof _out>)({
    [_in]: null as unknown as UInt32,
    [_out]: null as unknown as UInt32,

    [_check](ctx) {
      const { value } = ctx
      isUInt32(value) || ctx.addIssue(createIssue('NUMBER_INVALID_UINT32', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function uint32(): ZoudUInt32 {
  prototype ??= getUInt32Proto()

  return setPrototypeOf<ZoudUInt32>()(prototype)({ name: uint32Name })
}
