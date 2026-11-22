/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { includes, isFunction, isPlainObject, isResource } from 'loudash.ucode'

const ORIGINAL_SYMBOL = '\x00__ucode_ts_original__\x00'

// type SUPPORTED_MODULES = 'fs' | 'io' | 'resolv' | 'rtnl' | 'socket' | 'ubus' | 'uci' | 'uloop'

export function errorCleanify<T extends object>(arg: T): T
export function errorCleanify(original: object): unknown {
  if ((!isPlainObject(original) && !isResource(original)) || ORIGINAL_SYMBOL in original) return original

  const properties = isResource(original) ? proto(original) : original
  if (!isPlainObject(properties)) return original

  // prettier-ignore
  const errorHandler = 'error' in properties && isFunction(properties['error']) && includes(sprintf('%s', properties['error']), '[native code]')
    ? properties['error']
    : null

  if (!errorHandler) return original

  const wrapper: typeof original = {}
  // let wrapper = original
  if (type(original) === 'resource') {
    // wrapper = {}
    wrapper[ORIGINAL_SYMBOL] = original
  }

  for (const name in properties) {
    const value = properties[name]
    if (!isFunction(value)) {
      wrapper[name] = value
    } else if (name === 'error') {
      wrapper[name] = function (...args: unknown[]): unknown {
        return call(value, original, null, ...args)
      }
    } else {
      // wrap methods (except `error`)
      wrapper[name] = ((_name) =>
        function (...args: unknown[]): unknown {
          const unwrappedArgs = []
          const len = length(args)

          if (len) {
            // prealloc array
            unwrappedArgs[len - 1] = null
          }

          // unwrap arguments
          for (let idx = 0; idx < len; idx++) {
            const arg = args[idx]
            unwrappedArgs[idx] = isPlainObject(arg) && ORIGINAL_SYMBOL in arg ? arg[ORIGINAL_SYMBOL] : arg
          }

          // clear previous errors
          // eslint-disable-next-line no-empty
          while (call(errorHandler, original)) {}

          // call original method
          const result = call(value, original, null, ...unwrappedArgs)

          // const errMsg = call(errorHandler, original)
          // if (errMsg) {
          //   let cause = `Error in call `
          //   const ctx = moduleName || (type(original) === 'resource' ? original : null)
          //   cause += (ctx ? sprintf('%s.', ctx) : '') + sprintf('%s(...)', name)
          //   die(Error(errMsg, { cause }))
          // }

          return errorCleanify(result)
        })(name)
    }
  }

  return wrapper
}
