import type { Prettify } from 'ucode-tsutils'
import { entries, flow, guardNever, isBoolean, isNullable, toArray, joinNonEmpty, joinWithEmpty, mapJoinNonEmpty } from 'loudash'
import type {
  NginxMultiline,
  TNginxComplexValue,
  TNginxSize,
  TNginxTime,
  TNginxValue,
  TNginxValueBoolean,
  TNginxVar,
  TNginxVarUsageExample,
} from '../../types.d.ts'
import { type CtxSpec, boolVal, directive, isDirectiveRenderableValue } from '../../render.uc.ts'

export type THttpCtxJsVars = never

/// `location` and `limit_except` ctx

export type THttpServerLocationAndLimitExceptCtxJs = {
  js_body_filter?:
    | TNginxValue<'module.function [buffer_type=string | buffer]'>
    | {
        handler: TNginxValue<'module.function'>
        buffer_type?: 'string' | 'buffer'
      }
  js_content?: TNginxValue<'module.function'>
  js_header_filter?: TNginxValue<'module.function'>
}

const httpServerLocationAndLimitExceptCtxJs: CtxSpec<THttpServerLocationAndLimitExceptCtxJs> = {
  js_body_filter: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { handler, buffer_type, ...rest } = value
      guardNever(rest)

      return joinNonEmpty([handler, isDirectiveRenderableValue(buffer_type) ? `buffer_type=${buffer_type}` : buffer_type], ' ')
    }),
}

/// `http`, `server` and `location` ctx

// prettier-ignore
export type THttpAndServerAndLocationCtxJs = {
  /** @default 128 */
  js_context_reuse?: TNginxValue<128, number>
  /** @default 'njs' */
  js_engine?: 'njs' | 'qjs'
  /** @default '16k' */
  js_fetch_buffer_size?: TNginxValue<'16k', TNginxSize>
  /**
   * @see `openssl ciphers`
   * @default 'HIGH:!aNULL:!MD5'
   */
  js_fetch_ciphers?: TNginxValue<'HIGH:!aNULL:!MD5'>
  /** @default '1m' */
  js_fetch_max_response_buffer_size?: TNginxValue<'1m', TNginxSize>
  /** @default 'TLSv1 TLSv1.1 TLSv1.2' */
  js_fetch_protocols?:
    | TNginxValue<'TLSv1 TLSv1.1 TLSv1.2' | 'TLSv1.2 TLSv1.3'>
    | {
      tls1: boolean
      tls11: boolean
      tls12: boolean
      tls13: boolean
    }
  /** @default '60s' */
  js_fetch_timeout?: TNginxValue<'60s', TNginxTime>
  js_fetch_trusted_certificate?: TNginxValue<'/path/to/ca.pem'>
  /** @default 'on' */
  js_fetch_verify?: TNginxValueBoolean
  /** @default 100 */
  js_fetch_verify_depth?: TNginxValue<100, number>
  js_fetch_proxy?: TNginxComplexValue<'https://[user:password@]host:port' | TNginxVarUsageExample>
  /** @default 0 */
  js_fetch_keepalive?: TNginxValue<0, number>
  /** @default 1000 */
  js_fetch_keepalive_requests?: TNginxValue<1000, number>
  /** @default '1h' */
  js_fetch_keepalive_time?: TNginxValue<'1h', TNginxTime>
  /** @default '60s' */
  js_fetch_keepalive_timeout?: TNginxValue<'60s', TNginxTime>
  js_import?: NginxMultiline<TNginxValue<'/path/to/moduleName.js' | 'export_name from /path/to/moduleName.js'>>
  // js_include?: TValue<'/path/to/file.js'>
  js_path?: TNginxValue<'/modules/base/path'>
  js_preload_object?: NginxMultiline<TNginxValue<'/path/to/static_data.json' | 'static_data from /path/to/static_data.json'>>
  js_set?: NginxMultiline<
    | TNginxValue<`$varName ${'fn_name' | 'module.fn_name'}${'' | ' nocache'}`>
    | {
      targetVar: TNginxVar
      handler: TNginxValue<'fn_name' | 'module.fn_name'>
      nocache?: boolean
    }
  >
  js_var?: NginxMultiline<
    | TNginxComplexValue<'$variable' | '$variable [value]'>
    | {
      varName: TNginxVar<'variable'>
      value?: TNginxValue
    }
  >
}

const httpAndServerAndLocationCtx: CtxSpec<THttpAndServerAndLocationCtxJs> = {
  js_fetch_protocols: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      // prettier-ignore
      return mapJoinNonEmpty(entries(value), ([key, isEnabled]) => {
        if (!isEnabled) return null

        switch (key) {
          case 'tls1':
            return 'TLSv1'
          case 'tls11':
            return 'TLSv1.1'
          case 'tls12':
            return 'TLSv1.2'
          case 'tls13':
            return 'TLSv1.3'
          default:
            return guardNever(key)
        }
      }, ' ')
    }),

  js_set: (name, value) =>
    directive(
      name,
      map(toArray(value), (value) => {
        if (isDirectiveRenderableValue(value)) return value

        const { targetVar, handler, nocache, ...rest } = value
        guardNever(rest)

        return joinNonEmpty([targetVar, handler, isBoolean(nocache) ? 'nocache' : null], ' ')
      }),
    ),

  js_var: (name, value) =>
    directive(
      name,
      map(toArray(value), (jsVar) => {
        if (isDirectiveRenderableValue(jsVar)) return jsVar

        const { varName, value, ...rest } = jsVar
        guardNever(rest)

        return joinNonEmpty([varName, value], ' ')
      }),
    ),
}

/// `limit_except` ctx

// prettier-ignore
export type THttpServerLocationLimitExceptCtxJs = Prettify<
  & THttpServerLocationAndLimitExceptCtxJs
  & {}
>

export const httpServerLocationLimitExceptCtxJs: CtxSpec<THttpServerLocationLimitExceptCtxJs> = {
  ...httpServerLocationAndLimitExceptCtxJs,
}

/// `location` ctx

// prettier-ignore
export type THttpServerLocationCtxJs = Prettify<
  & THttpServerLocationAndLimitExceptCtxJs
  & THttpAndServerAndLocationCtxJs
  & {
    js_periodic?:
      | TNginxValue<'main.handler interval=60s worker_affinity=all'>
      | {
        handler: TNginxValue<'fn_name' | 'module.fn_name'>
        /** @default '5s' */
        interval?: TNginxValue<'5s', TNginxTime>
        jitter?: TNginxTime
        worker_affinity?: 'all' | TNginxValue<'0101'>
      }
  }
>

export const httpServerLocationCtxJs: CtxSpec<THttpServerLocationCtxJs> = {
  ...httpServerLocationAndLimitExceptCtxJs,
  ...httpAndServerAndLocationCtx,

  js_periodic: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { handler, ...rest } = value

      return flow(
        () => entries(rest),
        (_) =>
          map(_, ([key, val]) => {
            if (isNullable(val)) return val

            switch (key) {
              case 'interval':
              case 'jitter':
              case 'worker_affinity':
                return isDirectiveRenderableValue(val) ? boolVal(!!val, `${key}=${val}`) : guardNever(val)
              default:
                return guardNever(key)
            }
          }),
        (opts) => joinNonEmpty([handler, ...opts], ' '),
      )()
    }),
}

/// `server` ctx

// prettier-ignore
export type THttpServerCtxJs = Prettify<
  & THttpAndServerAndLocationCtxJs
  & {}
>

export const httpServerCtxJs: CtxSpec<THttpServerCtxJs> = httpAndServerAndLocationCtx

/// `http` ctx

// prettier-ignore
export type THttpCtxJs = Prettify<
  & THttpAndServerAndLocationCtxJs
  & {
    js_shared_dict_zone?: NginxMultiline<
      | TNginxValue<'zone=foo:1M timeout=60s' | 'zone=bar:512K timeout=30s evict'>
      | {
        zone:
          | TNginxValue<'zone=foo:1M'>
          | {
            name: TNginxValue<'foo'>
            size: TNginxValue<'1M', TNginxSize>
          }
        timeout?: TNginxTime
        type?: 'string' | 'number'
        evict?: boolean
        state?: TNginxValue<'/path/to/state.json'>
      }
    >
  }
>

export const httpCtxJs: CtxSpec<THttpCtxJs> = {
  ...httpAndServerAndLocationCtx,

  js_shared_dict_zone: (name, value) =>
    directive(
      name,
      map(toArray(value), (value) => {
        if (isDirectiveRenderableValue(value)) return value

        // const { zone, timeout, type, evict, state } = value
        const { zone: zoneRaw, ...rest } = value

        // prettier-ignore
        const zone = isDirectiveRenderableValue(zoneRaw)
          ? zoneRaw
          : joinWithEmpty([zoneRaw.name, zoneRaw.size], ':')

        return flow(
          () => entries(rest),
          (_) =>
            map(_, ([key, val]) => {
              if (isNullable(val)) return val

              switch (key) {
                case 'evict':
                  return isBoolean(val) ? key : guardNever(val)
                case 'timeout':
                case 'type':
                case 'state':
                  return isDirectiveRenderableValue(val) ? boolVal(!!val, `${key}=${value}`) : guardNever(val)
                default:
                  return guardNever(key)
              }
            }),
          (opts) => joinNonEmpty([zone, ...opts], ' '),
        )()
      }),
    ),
}
