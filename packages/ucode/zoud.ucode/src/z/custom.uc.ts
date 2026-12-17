/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { GuardedType } from 'loudash.ucode/types'
import type { ZoudIssues } from 'zoud.ucode'
import { isBoolean, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { type ZoudCore, ZoudCoreProto, _check, _out, _parse, _schema, createIssue } from './core/core.uc.ts'
import { type Ctx } from './core/core.uc.ts'

const customName = 'custom'
const _fn = Symbol('fn')
const _code = Symbol('code')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [customName]: ZoudCustom
  }
  interface ZoudIssues {
    CUSTOM: null
  }
}

export interface ZoudCustom<O = unknown, I = unknown> extends ZoudCore<O, I> {
  readonly name: typeof customName

  [_fn]: CustomFn | null
  [_code]: keyof ZoudIssues | null
}

type CustomFn<C = Ctx> = (arg: unknown, ctx: C, failFast: boolean) => boolean | Ctx

let prototype: ReturnType<typeof getCustomProto>

function getCustomProto() {
  return partialPrototypeOf<ZoudCustom>()(ZoudCoreProto)({
    [_check](ctx, failFast) {
      const res = this[_fn] ? this[_fn](ctx.value, ctx, failFast) : true

      // add issue only if fn returns `false` and ctx has no issues yet
      if (isBoolean(res) && !res && ctx.success) {
        ctx.addIssue(createIssue(this[_code] || 'CUSTOM', { input: ctx.value }))
      }
    },
  })
}

export function custom<const F extends CustomFn>(
  fn?: F,
  code?: keyof ZoudIssues | null | undefined,
): ZoudCustom<GuardedType<F, unknown>, GuardedType<F, unknown>>
export function custom<const T = unknown>(fn?: CustomFn, code?: keyof ZoudIssues | null | undefined): ZoudCustom<T, T>
/* @__NO_SIDE_EFFECTS__ */
export function custom(fn?: CustomFn | null | undefined, code?: keyof ZoudIssues | null | undefined): ZoudCustom {
  prototype ??= getCustomProto()

  return setPrototypeOf<ZoudCustom>()(prototype)({
    name: customName,
    [_fn]: fn ?? null,
    [_code]: code ?? null,
  })
}
