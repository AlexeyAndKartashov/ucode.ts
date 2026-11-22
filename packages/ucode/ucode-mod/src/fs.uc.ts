/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-ucode/ucode-mod-fs" preserve="true" />
import { type Result, fail, ok } from 'flatry.ucode'
import { assign, isNonNullable } from 'loudash.ucode'
import { Error } from 'system.ucode'
import { errorCleanify } from './utils/errorCleanify.uc.ts'
import { clearErrors, createError } from './utils/errors.uc.ts'

import fs = require('fs')

/**
 * # Filesystem Access
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L139-L141 package}
 *
 * The `fs` module provides functions for interacting with the file system.
 *
 * Functions can be individually imported and directly accessed using the
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#named_import named import}
 * syntax:
 *
 *   ```
 *   import { readlink, popen } from 'fs';
 *
 *   let dest = readlink('/sys/class/net/eth0');
 *   let proc = popen('ps ww');
 *   ```
 *
 * Alternatively, the module namespace can be imported
 * using a wildcard import statement:
 *
 *   ```
 *   import * as fs from 'fs';
 *
 *   let dest = fs.readlink('/sys/class/net/eth0');
 *   let proc = fs.popen('ps ww');
 *   ```
 *
 * Additionally, the filesystem module namespace may also be imported by invoking
 * the `ucode` interpreter with the `-lfs` switch.
 *
 * @module fs
 */
export const fsMod = assign(errorCleanify(fs), {
  flatry: <RetVal>(cb: () => RetVal): Result<RetVal> => {
    clearErrors(fs.error)

    try {
      const res = cb()
      if (isNonNullable(res)) return ok(res)

      const err = createError(fs.error())
      return err ? fail(err) : ok(res)
    } catch (err) {
      return fail(Error(err, { cause: createError(fs.error()) }))
    }
  },
})

export { fsMod as fs }
