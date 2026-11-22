/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isIeee754Number, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { _check, _in, _out, createIssue } from '../core/core.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

export const ieee754Name = 'ieee754'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [ieee754Name]: ZoudIeee754
  }
  interface ZoudIssues {
    NUMBER_INVALID_IEEE754: null
  }
}

export interface ZoudIeee754 extends Omit<ZoudNumber<Ieee754Number>, 'name'> {
  readonly name: typeof ieee754Name
}

let prototype: ReturnType<typeof getIeee754Proto>

function getIeee754Proto() {
  return partialPrototypeOf<ZoudIeee754>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, typeof _out | typeof _in>)({
    [_in]: null as unknown as Ieee754Number,
    [_out]: null as unknown as Ieee754Number,

    [_check](ctx) {
      const { value } = ctx
      isIeee754Number(value) || ctx.addIssue(createIssue('NUMBER_INVALID_IEEE754', { input: value }))
    },
  })
}

export function ieee754(): ZoudIeee754 {
  prototype ??= getIeee754Proto()

  return setPrototypeOf<ZoudIeee754>()(prototype)({ name: ieee754Name })
}
