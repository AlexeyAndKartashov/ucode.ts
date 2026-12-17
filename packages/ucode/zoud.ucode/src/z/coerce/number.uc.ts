/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { _check, type _in } from '../core/core.uc.ts'
import { type ZoudNumber, getNumberProto } from '../numbers/number.uc.ts'

const coercedNumberName = 'coercedNumber'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [coercedNumberName]: ZoudCoercedNumber
  }
}

export interface ZoudCoercedNumber extends Omit<ZoudNumber, 'name' | typeof _in> {
  readonly name: typeof coercedNumberName
  [_in]: unknown
}

let prototype: ReturnType<typeof getCoercedNumberProto>

function getCoercedNumberProto() {
  return partialPrototypeOf<ZoudCoercedNumber>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, 'name'>)({
    [_check](ctx) {
      ctx.value = +(ctx.value as number)
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function number(): ZoudCoercedNumber {
  prototype ??= getCoercedNumberProto()

  return setPrototypeOf<ZoudCoercedNumber>()(prototype)({ name: coercedNumberName })
}
