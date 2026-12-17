/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _in, _out, createIssue } from './core/core.uc.ts'

export const neverName = 'never'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [neverName]: ZoudNever
  }
  interface ZoudIssues {
    NEVER_INVALID: null
  }
}

export interface ZoudNever extends ZoudCore<never, never> {
  readonly name: typeof neverName
}

let prototype: ReturnType<typeof getNeverProto>

function getNeverProto() {
  return partialPrototypeOf<ZoudNever>()(ZoudCoreProto)({
    [_in]: null as unknown as never,
    [_out]: null as unknown as never,
    [_check](ctx) {
      ctx.addIssue(createIssue('NEVER_INVALID', { input: ctx.value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function never(): ZoudNever {
  prototype ??= getNeverProto()

  return setPrototypeOf<ZoudNever>()(prototype)({ name: neverName })
}
