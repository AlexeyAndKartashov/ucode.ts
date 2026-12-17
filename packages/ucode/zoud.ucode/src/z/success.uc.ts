/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { assertIs, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { handleChecks } from './core/check.uc.ts'
import {
  type InferIn,
  MAX_DEPTH,
  type ZoudCore,
  ZoudCoreProto,
  type ZoudCoreWrapper,
  _check,
  _default,
  _nullable,
  _optin,
  _optout,
  _out,
  _parse,
  _prefault,
  _schema,
  createCtx,
  parseFinalize,
} from './core/core.uc.ts'
import { invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'
import { UNDEFINED } from './core/utils/consts.uc.ts'

const successName = 'success'

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [successName]: ZoudSuccess
  }
}

export interface ZoudSuccess<S extends ZoudCore = ZoudCore> extends ZoudCoreWrapper<S, boolean, InferIn<S>> {
  readonly name: typeof successName

  [_nullable]: true
  [_optin]: true
  [_optout]: false
  [_default]: undefined
  [_prefault]: undefined
  [_schema]: S
}

let prototype: ReturnType<typeof getSuccessProto>

function getSuccessProto() {
  return partialPrototypeOf<ZoudSuccess>()(
    ZoudCoreProto as Omit<typeof ZoudCoreProto, typeof _optin | typeof _optout | typeof _nullable | typeof _default | typeof _prefault>,
  )({
    [_nullable]: true,
    [_optin]: true,
    [_optout]: false,
    [_default]: UNDEFINED,
    [_prefault]: UNDEFINED,

    [_check]() {},

    [_parse](arg, failFast, depth) {
      assertIs<ZoudSuccess>(this)
      assert(depth < MAX_DEPTH, `ZoudRuntimeError: Maximum schema depth (${MAX_DEPTH}) exceeded.`)

      const innerCtx = this[_schema][_parse](arg, true, depth + 1)
      const ctx = createCtx(innerCtx.success)
      handleChecks(this, ctx, failFast, depth)
      parseFinalize(this, ctx)

      return ctx
    },

    unwrap() {
      return this[_schema]
    },
  })
}

export function success<const S extends ZoudCore>(schema: S): ZoudSuccess<S>
/* @__NO_SIDE_EFFECTS__ */
export function success(schema: ZoudCore): ZoudSuccess {
  assert(isZoudType(schema), invalidZoudTypeMsg(successName))

  prototype ??= getSuccessProto()

  return setPrototypeOf<ZoudSuccess>()(prototype)({
    name: successName,
    [_schema]: schema,
  })
}
