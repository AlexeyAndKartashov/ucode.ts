/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-ucode/ucode-mod-uci" preserve="true" />
import { type Result, fail, ok } from 'flatry.ucode'
import { assign, isNonNullable, startsWith } from 'loudash.ucode'
import { Error } from 'system.ucode'
import { errorCleanify } from './utils/errorCleanify.uc.ts'
import { clearErrors, createError } from './utils/errors.uc.ts'

import uci = require('uci')

const NOT_FOUND_ERROR_MESSAGE = 'Entry not found'

/**
 * # OpenWrt UCI configuration
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L175-L177 package}
 *
 * The `uci` module provides access to the native OpenWrt
 * {@link https://github.com/openwrt/uci libuci} API for reading and
 * manipulating UCI configuration files.
 *
 * Functions can be individually imported and directly accessed using the
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#named_import named import}
 * syntax:
 *
 *   ```
 *   import { cursor } from 'uci';
 *
 *   let ctx = cursor();
 *   let hostname = ctx.get_first('system', 'system', 'hostname');
 *   ```
 *
 * Alternatively, the module namespace can be imported
 * using a wildcard import statement:
 *
 *   ```
 *   import * as uci from 'uci';
 *
 *   let ctx = uci.cursor();
 *   let hostname = ctx.get_first('system', 'system', 'hostname');
 *   ```
 *
 * Additionally, the uci module namespace may also be imported by invoking
 * the `ucode` interpreter with the `-luci` switch.
 */
const uciMod = assign(errorCleanify(uci), {
  flatry: <RetVal>(cb: () => RetVal): Result<RetVal> => {
    clearErrors(uci.error)

    try {
      const res = cb()
      if (isNonNullable(res)) return ok(res)

      const err = createError(uci.error())
      // return err ? fail(err) : ok(res)

      if (!err || startsWith(err.message, NOT_FOUND_ERROR_MESSAGE)) {
        return ok(res)
      }

      return fail(err)
    } catch (err) {
      return fail(Error(err, { cause: createError(uci.error()) }))
    }
  },
})

export { uciMod as uci }

// export const UciErrorCode = {
//   UCI_ERR_MEM: 1,
//   UCI_ERR_INVAL: 2,
//   UCI_ERR_NOTFOUND: 3,
//   UCI_ERR_IO: 4,
//   UCI_ERR_PARSE: 5,
//   UCI_ERR_DUPLICATE: 6,
//   UCI_ERR_UNKNOWN: 7,
// } as const

// import { Error } from 'ucode-lib-fixerr'
// import { includes, isFunction, isPlainObject, isResource, startsWith } from 'loudash.ucode'

// const NOT_FOUND_ERROR_MESSAGE = 'Entry not found'

// // `get`, `get_first` and `get_all` will be return `null` instead of throw exception on 'Entry not found' error
// function patchUciGets(module: typeof uci) {
//   const cursorFn = module['cursor']
//   if (!isFunction(cursorFn)) return

//   module['cursor'] = function (...args: unknown[]): unknown {
//     const cursor = call(cursorFn, module, null, ...args) // as IUciCursor | null
//     if (!isPlainObject(cursor) && !isResource(cursor)) return cursor

//     const properties = isResource(cursor) ? proto(cursor) : cursor
//     if (!isPlainObject(properties)) return cursor

//     const patchMethods = ['get', 'get_first', 'get_all'] as const

//     const wrapper: Partial<typeof properties> = {}

//     for (const name in properties) {
//       const value = properties[name]
//       if (!isFunction(value)) {
//         wrapper[name] = value
//       } else if (!includes(patchMethods, name)) {
//         wrapper[name] = function (...args: unknown[]): unknown {
//           return call(value, cursor, null, ...args)
//         }
//       } else {
//         wrapper[name] = ((_name) =>
//           function (...args: unknown[]): unknown {
//             try {
//               return call(value, cursor, null, ...args)
//             } catch (e) {
//               const err = Error(e)
//               if (startsWith(err.message, NOT_FOUND_ERROR_MESSAGE)) {
//                 return null
//               }

//               die(err)
//             }
//           })(name)
//       }
//     }

//     return wrapper
//   } as (typeof module)['cursor']
// }

// patchUciGets(wrapped)
