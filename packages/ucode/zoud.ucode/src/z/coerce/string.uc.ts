/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { _check, type _in } from '../core/core.uc.ts'
import { type ZoudString, getStringProto } from '../strings/string.uc.ts'

const coercedStringName = 'coercedString'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [coercedStringName]: ZoudCoercedString
  }
}

export interface ZoudCoercedString extends Omit<ZoudString, 'name' | typeof _in> {
  readonly name: typeof coercedStringName
  [_in]: unknown
}

let prototype: ReturnType<typeof getCoercedStringProto>

function getCoercedStringProto() {
  return partialPrototypeOf<ZoudCoercedString>()(getStringProto())({
    [_check](ctx) {
      ctx.value = `${ctx.value}`
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function string(): ZoudCoercedString {
  prototype ??= getCoercedStringProto()

  return setPrototypeOf<ZoudCoercedString>()(prototype)({
    name: coercedStringName,
    minLength: null,
    maxLength: null,
  })
}
