/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _out } from '../core/core.uc.ts'

const coercedBooleanName = 'coercedBoolean'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [coercedBooleanName]: ZoudCoercedBoolean
  }
}

export interface ZoudCoercedBoolean extends ZoudCore<boolean, unknown> {
  readonly name: typeof coercedBooleanName
}

let prototype: ReturnType<typeof getCoercedBooleanProto>

function getCoercedBooleanProto() {
  return partialPrototypeOf<ZoudCoercedBoolean>()(ZoudCoreProto)({
    [_check](ctx) {
      ctx.value = !!ctx.value
    },
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function boolean(): ZoudCoercedBoolean {
  prototype ??= getCoercedBooleanProto()

  return setPrototypeOf<ZoudCoercedBoolean>()(prototype)({ name: coercedBooleanName })
}
