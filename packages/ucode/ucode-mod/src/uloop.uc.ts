/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-ucode/ucode-mod-uloop" preserve="true" />
import { type Result, fail, ok } from 'flatry.ucode'
import { assign, isNonNullable } from 'loudash.ucode'
import { Error } from 'system.ucode'
import { errorCleanify } from './utils/errorCleanify.uc.ts'
import { clearErrors, createError } from './utils/errors.uc.ts'

import uloop = require('uloop')

/**
 * # OpenWrt uloop event loop
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L179-L181 package}
 *
 * The `uloop` binding provides functions for integrating with the OpenWrt
 * {@link https://github.com/openwrt/libubox/blob/master/uloop.h uloop library}.
 *
 * Functions can be individually imported and directly accessed using the
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#named_import named import}
 * syntax:
 *
 *   ```javascript
 *   import { init, handle, timer, interval, process, signal, task, run } from 'uloop';
 *
 *   init();
 *
 *   handle(…);
 *   timer(…);
 *   interval(…);
 *   process(…);
 *   signal(…);
 *   task(…);
 *
 *   run();
 *   ```
 *
 * Alternatively, the module namespace can be imported using a wildcard import
 * statement:
 *
 *   ```javascript
 *   import * as uloop from 'uloop';
 *
 *   uloop.init();
 *
 *   uloop.handle(…);
 *   uloop.timer(…);
 *   uloop.interval(…);
 *   uloop.process(…);
 *   uloop.signal(…);
 *   uloop.task(…);
 *
 *   uloop.run();
 *   ```
 *
 * Additionally, the uloop binding namespace may also be imported by invoking
 * the `ucode` interpreter with the `-luloop` switch.
 *
 * @module uloop
 */
const uloopMod = assign(errorCleanify(uloop), {
  flatry: <RetVal>(cb: () => RetVal): Result<RetVal> => {
    clearErrors(uloop.error)

    try {
      const res = cb()
      if (isNonNullable(res)) return ok(res)

      const err = createError(uloop.error())
      return err ? fail(err) : ok(res)
    } catch (err) {
      return fail(Error(err, { cause: createError(uloop.error()) }))
    }
  },
})

export { uloopMod as uloop }
