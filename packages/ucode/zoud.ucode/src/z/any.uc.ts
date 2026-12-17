/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _nullable, _out } from './core/core.uc.ts'

export const anyName = 'any'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [anyName]: ZoudAny
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ZoudAny extends ZoudCore<any, any> {
  readonly name: typeof anyName

  [_nullable]: true
}

let prototype: ReturnType<typeof getAnyProto>

function getAnyProto() {
  return partialPrototypeOf<ZoudAny>()(ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _nullable>)({
    [_nullable]: true,
    [_check]() {},
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function any(): ZoudAny {
  prototype ??= getAnyProto()

  return setPrototypeOf<ZoudAny>()(prototype)({
    name: anyName,
  })
}
