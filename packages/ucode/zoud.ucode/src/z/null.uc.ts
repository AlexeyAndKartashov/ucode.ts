/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isNull, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _nullable, _out, _values, createIssue } from './core/core.uc.ts'

export const nullName = 'null'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [nullName]: ZoudNull
  }
  interface ZoudIssues {
    NULL_INVALID: null
  }
}

export interface ZoudNull extends ZoudCore<null, null> {
  readonly name: typeof nullName

  [_nullable]: true
}

let prototype: ReturnType<typeof getNullProto>

function getNullProto() {
  return partialPrototypeOf<ZoudNull>()(ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _nullable>)({
    [_values]: [null],
    [_nullable]: true,

    [_check](ctx) {
      const { value } = ctx
      isNull(value) || ctx.addIssue(createIssue('NULL_INVALID', { input: value }))
    },
  })
}

export function nullSchema(): ZoudNull {
  prototype ??= getNullProto()

  return setPrototypeOf<ZoudNull>()(prototype)({ name: nullName })
}
