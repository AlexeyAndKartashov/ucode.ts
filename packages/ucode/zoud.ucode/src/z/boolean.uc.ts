/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isBoolean, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _out, createIssue } from './core/core.uc.ts'

export const booleanName = 'boolean'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [booleanName]: ZoudBoolean
  }
  interface ZoudIssues {
    BOOLEAN_INVALID: null
  }
}

export interface ZoudBoolean extends ZoudCore<boolean, boolean> {
  readonly name: typeof booleanName
}

let prototype: ReturnType<typeof getBooleanProto>

function getBooleanProto() {
  return partialPrototypeOf<ZoudBoolean>()(ZoudCoreProto)({
    [_check](ctx) {
      const { value } = ctx
      isBoolean(value) || ctx.addIssue(createIssue('BOOLEAN_INVALID', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function boolean(): ZoudBoolean {
  prototype ??= getBooleanProto()

  return setPrototypeOf<ZoudBoolean>()(prototype)({ name: booleanName })
}
