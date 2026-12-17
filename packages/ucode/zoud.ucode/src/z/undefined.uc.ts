/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isUndefined, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { UNDEFINED, type ZoudCore, ZoudCoreProto, _check, _optin, _optout, _out, _values, createIssue } from './core/core.uc.ts'

export const undefinedName = 'undefined'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [undefinedName]: ZoudUndefined
  }
  interface ZoudIssues {
    UNDEFINED_INVALID: null
  }
}

export interface ZoudUndefined extends ZoudCore<undefined, undefined> {
  readonly name: typeof undefinedName

  [_optin]: true
  [_optout]: true
}

let prototype: ReturnType<typeof getUndefinedProto>

function getUndefinedProto() {
  return partialPrototypeOf<ZoudUndefined>()(ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optin | typeof _optout>)({
    [_optin]: true,
    [_optout]: true,
    [_values]: [UNDEFINED],

    [_check](ctx) {
      const { value } = ctx
      isUndefined(value) || ctx.addIssue(createIssue('UNDEFINED_INVALID', { input: value }))
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function _undefined(): ZoudUndefined {
  prototype ??= getUndefinedProto()

  return setPrototypeOf<ZoudUndefined>()(prototype)({ name: undefinedName })
}
