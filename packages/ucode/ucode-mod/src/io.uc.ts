// todo /// <reference types="@types-ucode/ucode-mod-io" preserve="true" />
import { Error } from 'ucode-lib'
import { type Result, fail, ok } from 'ucode-lib-flatry'
import { assign, isNonNullable } from 'ucode-loudash'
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
