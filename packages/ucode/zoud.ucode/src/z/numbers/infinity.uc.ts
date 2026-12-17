/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isInfinite, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _in, _out, createIssue } from '../core/core.uc.ts'

export const infinityName = 'infinity'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [infinityName]: ZoudInfinity
  }
  interface ZoudIssues {
    NUMBER_INVALID_INFINITY: null
  }
}

export interface ZoudInfinity extends ZoudCore<Double, Double> {
  readonly name: typeof infinityName
}

let prototype: ReturnType<typeof getInfinityProto>

function getInfinityProto() {
  return partialPrototypeOf<ZoudInfinity>()(ZoudCoreProto)({
    [_check](ctx) {
      const { value } = ctx
      isInfinite(value) || ctx.addIssue(createIssue('NUMBER_INVALID_INFINITY', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function infinity(): ZoudInfinity {
  prototype ??= getInfinityProto()

  return setPrototypeOf<ZoudInfinity>()(prototype)({ name: infinityName })
}
