/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _nullable, _out } from './core/core.uc.ts'

export const unknownName = 'unknown'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [unknownName]: ZoudUnknown
  }
}

export interface ZoudUnknown extends ZoudCore<unknown, unknown> {
  readonly name: typeof unknownName

  [_nullable]: true
}

let prototype: ReturnType<typeof getUnknownProto>

function getUnknownProto() {
  return partialPrototypeOf<ZoudUnknown>()(ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _nullable>)({
    [_nullable]: true,
    [_check]() {},
  })
}

/* @__NO_SIDE_EFFECTS__ */
export function unknown(): ZoudUnknown {
  prototype ??= getUnknownProto()

  return setPrototypeOf<ZoudUnknown>()(prototype)({
    name: unknownName,
  })
}
