/** @link https://nginx.org/ru/docs/stream/ngx_stream_proxy_module.html */

import { entries, flow, guardNever, isArray, isNullable, omit, toArray, joinNonEmpty, mapJoinNonEmpty } from 'loudash'
import type { HostnameExample, HostnamePortLike, IpPortLike } from 'ip-utils'
import type {
  NginxMultiline,
  TNginxComplexValue,
  TNginxModules,
  TNginxModulesAll,
  TNginxSize,
  TNginxTime,
  TNginxValue,
  TNginxValueBoolean,
  TNginxValueUnixSocketExample,
  TNginxVarExample,
  TNginxVarUsageExample,
} from '../../types.d.ts'
import { type CtxSpec, boolVal, isDirectiveRenderableValue, directive } from '../../render.uc.ts'

export type TStreamCtxProxyVars = never

/// `stream` and `server` shared ctx

// prettier-ignore
export type TStreamAndServerSharedCtxProxy<Modules extends Pick<TNginxModules, 'proxySocketMarkPatch'>> =
  {
    proxy_bind?:
      | TNginxValueBoolean<false>
      | TNginxComplexValue<`${TProxyBindAddrExample} transparent`>
      | {
        addr: TProxyBindAddr
        transparent?: boolean
      }
    // /** @default 'off' */
    // proxy_bind_dynamic?: TValueBoolean
    /** @default '16k' */
    proxy_buffer_size?: TNginxValue<'16k', TNginxSize>
    /** @default '60s' */
    proxy_connect_timeout?: TNginxValue<'60s', TNginxTime>
    /** @default 0 */
    proxy_download_rate?: TNginxComplexValue<0 | TNginxVarExample<'rate'>>
    /** @default 'off' */
    proxy_half_close?: TNginxValueBoolean
    /** @default 'on' */
    proxy_next_upstream?: TNginxValueBoolean
    /** @default 0 */
    proxy_next_upstream_timeout?: TNginxValue<0, TNginxTime>
    /** @default 0 */
    proxy_next_upstream_tries?: TNginxValue<0, number>
    /** @default 0 */
    proxy_upload_rate?: TNginxComplexValue<0 | TNginxVarExample<'rate'>>
    /** @default 'off' */
    proxy_protocol?: TNginxValueBoolean
    /** @default 0 */
    proxy_requests?: TNginxValue<0>
    /** @default 0 */
    proxy_responses?: TNginxValue<0>
    // /** @default 'off' */
    // proxy_session_drop?: TValueBoolean
    /** @default 'off' */
    proxy_socket_keepalive?: TNginxValueBoolean
  } & (
    Modules['proxySocketMarkPatch'] extends true ? {
      /** @default 'off' */
      proxy_socket_mark?:
        | TNginxValueBoolean<false>
        | NginxMultiline<
            | TNginxValue<'0x01', `0x${string}` | number>
            | TNginxValue<256, number>
            | TNginxValue<'0x01 0x10 256'>
          >
    } : {}
  ) & {
    /** @default 'off' */
    proxy_ssl?: TNginxValueBoolean
    proxy_ssl_certificate?: TNginxComplexValue<'/path/to/cert.pem' | TNginxVarUsageExample>
    /** @default 'off' */
    proxy_ssl_certificate_cache?:
    | TNginxValueBoolean<false>
    | TNginxValue<'max=1000 inactive=20s valid=1m'>
    | {
      max: TNginxValue<1000, number>
      inactive?: TNginxValue<'20s', TNginxTime>
      valid?: TNginxValue<'1m', TNginxTime>
    }
    proxy_ssl_certificate_key?: TNginxComplexValue<'/path/to/cert.key' | TNginxVarUsageExample | 'store:_scheme_:_id_'>
    /**
     * @see `openssl ciphers`
     * @default 'DEFAULT'
     */
    proxy_ssl_ciphers?: TNginxValue<'DEFAULT'>
    proxy_ssl_conf_command?: NginxMultiline<
      | TNginxValue<'_name_ _value_'>
      | [name: TNginxValue<'_name_'>, value: TNginxValue<'_value_'>]
      | {
        name: TNginxValue<'_name_'>
        value: TNginxValue<'_value_'>
      }
    >
    proxy_ssl_crl?: TNginxValue<'/path/to/crl.pem'>
    // proxy_ssl_key_log?: TValue<'/path/to/keylogfile'>
    /** @default value from `proxy_pass` */
    proxy_ssl_name?: TNginxComplexValue<HostnameExample>
    proxy_ssl_password_file?: TNginxValue<'/path/to/passwords/file'>
    /** @default 'TLSv1.3' */
    proxy_ssl_protocols?:
      | TNginxValue<'TLSv1.3' | 'SSLv2 SSLv3 TLSv1 TLSv1.1 TLSv1.2 TLSv1.3'>
      | {
        tls13: boolean
        tls12: boolean
        tls11: boolean
        tls1: boolean
        ssl3: boolean
        ssl2: boolean
      }
    /** @default 'off' */
    proxy_ssl_server_name?: TNginxValueBoolean
    /** @default 'off' */
    proxy_ssl_session_reuse?: TNginxValueBoolean
    proxy_ssl_trusted_certificate?: TNginxValue<'/path/to/ca.pem'>
    /** @default 'off' */
    proxy_ssl_verify?: TNginxValueBoolean
    /** @default 1 */
    proxy_ssl_verify_depth?: TNginxValue<1, number>
    /** @default '10m' */
    proxy_timeout?: TNginxValue<'10m', TNginxTime>
  }

export type TProxyBindAddr = TNginxComplexValue<TProxyBindAddrExample>
type TProxyBindAddrExample = TNginxVarExample<'remote_addr'> | IpLike

const ctxShared: CtxSpec<TStreamAndServerSharedCtxProxy<TNginxModulesAll>> = {
  proxy_bind: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { addr, transparent, ...rest } = value
      guardNever(rest)

      return joinNonEmpty([addr, boolVal(transparent, 'transparent')], ' ')
    }),

  proxy_socket_mark: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      return joinNonEmpty(value, ' ')
    }),

  proxy_ssl_certificate_cache: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { max, inactive, valid, ...rest } = value
      guardNever(rest)

      return flow(
        () => omit(value, ['max']),
        (_) =>
          map(entries(_), ([key, val]) => {
            if (isNullable(val)) return null

            switch (key) {
              case 'inactive':
              case 'valid':
                // prettier-ignore
                return isDirectiveRenderableValue(val)
                  ? boolVal(!!key, `${key}=${val}`)
                  : guardNever(val)
              default:
                return guardNever(key)
            }
          }),
        (opts) => joinNonEmpty([max, ...opts], ' '),
      )()
    }),

  proxy_ssl_conf_command: (name, value) =>
    directive(
      name,
      map(toArray(value), (cmd) => {
        if (isDirectiveRenderableValue(cmd)) return cmd

        if (isArray(cmd)) {
          return joinNonEmpty(cmd, ' ')
        }

        const { name, value, ...rest } = cmd
        guardNever(rest)

        return joinNonEmpty([name, value], ' ')
      }),
    ),

  proxy_ssl_protocols: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      // prettier-ignore
      return mapJoinNonEmpty(entries(value), ([key, isEnabled]) => {
        if (!isEnabled) return null

        switch (key) {
          case 'ssl2':
            return 'SSLv2'
          case 'ssl3':
            return 'SSLv3'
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
}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxProxy<Modules extends Pick<TNginxModules, 'proxySocketMarkPatch'>> =
  & TStreamAndServerSharedCtxProxy<Modules>
  & {
    proxy_pass?: TProxyPass
  }

export type TProxyPass = TNginxComplexValue<TProxyPassAddrExample>
type TProxyPassAddrExample = TNginxVarExample<'upstream'> | IpPortLike | HostnamePortLike | TNginxValueUnixSocketExample

export const streamServerCtxProxy: CtxSpec<TStreamServerCtxProxy<TNginxModulesAll>> = ctxShared

/// `stream` ctx

// prettier-ignore
export type TStreamCtxProxy<Modules extends Pick<TNginxModules, 'proxySocketMarkPatch'>> = TStreamAndServerSharedCtxProxy<Modules>

export const streamCtxProxy: CtxSpec<TStreamCtxProxy<TNginxModulesAll>> = ctxShared
