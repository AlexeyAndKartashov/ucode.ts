/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-ucode/ucode-mod-rtnl" preserve="true" />
import { type Result, fail, ok } from 'flatry.ucode'
import { assign, isNonNullable } from 'loudash.ucode'
import { Error } from 'system.ucode'
import { errorCleanify } from './utils/errorCleanify.uc.ts'
import { clearErrors, createError } from './utils/errors.uc.ts'

import rtnl = require('rtnl')

/**
 * # RTNL
 *
 * The rtnl plugin provides access to the Linux routing netlink API.
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L159-L161 package}
 *
 * {@link https://github.com/jow-/ucode/blob/61679aa81ba0fe8f035d8a6ff1cbc3e129e1cf61/lib/rtnl.c source}
 *
 * {@link https://github.com/freifunk-berlin/falter-packages/blob/1f502de3f1405746748508fbe7e3266c71955ff0/packages/tunspace/tunspace.uc example}
 */
export const rtnlMod = assign(errorCleanify(rtnl), {
  flatry: <RetVal>(cb: () => RetVal): Result<RetVal> => {
    clearErrors(rtnl.error)

    try {
      const res = cb()
      if (isNonNullable(res)) return ok(res)

      const err = createError(rtnl.error())
      return err ? fail(err) : ok(res)
    } catch (err) {
      return fail(Error(err, { cause: createError(rtnl.error()) }))
    }
  },
})

export { rtnlMod as rtnl }
