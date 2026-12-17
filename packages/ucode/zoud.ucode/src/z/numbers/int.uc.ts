/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isInteger, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { _check, _in, _out, createIssue } from '../core/core.uc.ts'
import { type ZoudNumber, getNumberProto } from './number.uc.ts'

const intName = 'int'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [intName]: ZoudInt
  }
  interface ZoudIssues {
    NUMBER_INVALID_INT: null
  }
}

export interface ZoudInt extends Omit<ZoudNumber<Int>, 'name'> {
  readonly name: typeof intName
}

let prototype: ReturnType<typeof getIntProto>

function getIntProto() {
  return partialPrototypeOf<ZoudInt>()(getNumberProto() as Omit<ReturnType<typeof getNumberProto>, 'name' | typeof _in | typeof _out>)({
    [_in]: null as unknown as Int,
    [_out]: null as unknown as Int,

    [_check](ctx) {
      const { value } = ctx
      isInteger(value) || ctx.addIssue(createIssue('NUMBER_INVALID_INT', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function int(): ZoudInt {
  prototype ??= getIntProto()

  return setPrototypeOf<ZoudInt>()(prototype)({ name: intName })
}
