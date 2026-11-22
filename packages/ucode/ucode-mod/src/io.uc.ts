/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
// todo /// <reference types="@types-ucode/ucode-mod-io" preserve="true" />
import { type Result, fail, ok } from 'flatry.ucode'
import { assign, isNonNullable } from 'loudash.ucode'
import { Error } from 'system.ucode'
import { errorCleanify } from './utils/errorCleanify.uc.ts'
import { clearErrors, createError } from './utils/errors.uc.ts'

import io = require('io')

const ioMod = assign(errorCleanify(io), {
  flatry: <RetVal>(cb: () => RetVal): Result<RetVal> => {
    clearErrors(io.error)

    try {
      const res = cb()
      if (isNonNullable(res)) return ok(res)

      const err = createError(io.error())
      return err ? fail(err) : ok(res)
    } catch (err) {
      return fail(Error(err, { cause: createError(io.error()) }))
    }
  },
})

export { ioMod as io }
