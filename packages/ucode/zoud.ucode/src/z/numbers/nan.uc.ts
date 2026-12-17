/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isNaN, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _in, _out, createIssue } from '../core/core.uc.ts'

export const nanName = 'nan'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [nanName]: ZoudNaN
  }
  interface ZoudIssues {
    NUMBER_INVALID_NAN: null
  }
}

export interface ZoudNaN extends ZoudCore<NaN, NaN> {
  readonly name: typeof nanName
}

let prototype: ReturnType<typeof getNanProto>

function getNanProto() {
  return partialPrototypeOf<ZoudNaN>()(ZoudCoreProto)({
    [_check](ctx) {
      const { value } = ctx
      isNaN(value) || ctx.addIssue(createIssue('NUMBER_INVALID_NAN', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function nan(): ZoudNaN {
  prototype ??= getNanProto()

  return setPrototypeOf<ZoudNaN>()(prototype)({ name: nanName })
}
