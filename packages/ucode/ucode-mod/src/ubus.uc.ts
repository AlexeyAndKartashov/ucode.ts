/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-ucode/ucode-mod-ubus" preserve="true" />
import type { Maybe } from 'loudash.ucode/types'
import { type Result, fail, ok } from 'flatry.ucode'
import { assign, isNonNullable } from 'loudash.ucode'
import { Error } from 'system.ucode'
import { errorCleanify } from './utils/errorCleanify.uc.ts'
import { clearErrors, createError } from './utils/errors.uc.ts'

import ubus = require('ubus')

/**
 * # Ubus
 *
 * The ubus module allows ucode template scripts to enumerate and invoke ubus procedures.
 *
 * {@link https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/utils/ucode/Makefile#L171-L173 package}
 *
 * {@link https://github.com/jow-/ucode/blob/61679aa81ba0fe8f035d8a6ff1cbc3e129e1cf61/lib/ubus.c source}
 *
 */
const ubusMod = assign(errorCleanify(ubus), {
  flatry: <RetVal>(cb: () => RetVal, errorAsNum?: Maybe<undefined | boolean>): Result<RetVal> => {
    clearErrors(ubus.error)

    try {
      const res = cb()
      if (isNonNullable(res)) return ok(res)

      const err = createError(ubus.error(errorAsNum), errorAsNum)
      return err ? fail(err) : ok(res)
    } catch (err) {
      return fail(Error(err, { cause: createError(ubus.error(errorAsNum), errorAsNum) }))
    }
  },
})

export { ubusMod as ubus }
