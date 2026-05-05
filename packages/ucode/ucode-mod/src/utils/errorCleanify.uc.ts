// import { Error } from 'ucode-lib-fixerr'
import { includes, isFunction, isPlainObject, isResource } from 'ucode-lib-loudash'

const ORIGINAL_SYMBOL = '\x00__ucode_ts_original__\x00'

type SUPPORTED_MODULES = 'fs' | 'io' | 'resolv' | 'rtnl' | 'socket' | 'ubus' | 'uci' | 'uloop'

function wrap<T>(arg: T, moduleName?: SUPPORTED_MODULES): T
function wrap(original: unknown, _moduleName?: SUPPORTED_MODULES): unknown {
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
            // @ts-expect-error
            unwrappedArgs[idx] = arg && ORIGINAL_SYMBOL in arg ? arg[ORIGINAL_SYMBOL] : arg
          }

          // clear previous errors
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

          return wrap(result)
        })(name)
    }
  }

  return wrapper
}

export function errorCleanify<T>(module: T, moduleName: SUPPORTED_MODULES): T {
  return wrap(module, moduleName)
}
