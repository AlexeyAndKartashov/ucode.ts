/** @link https://nginx.org/ru/docs/stream/ngx_stream_ssl_module.html */

import type { MaybeArray, Prettify, RequiredAtLeastOneProperty } from 'ucode-tsutils'
import { entries, guardNever, isArray, isBoolean, isNonNullable, toArray, joinNonEmpty, joinWithEmpty, mapJoinNonEmpty } from 'loudash'
import type { NginxMultiline, TNginxComplexValue, TNginxSize, TNginxTime, TNginxValue, TNginxValueBoolean } from '../../types.d.ts'
import { type CtxSpec, directive, isDirectiveRenderableValue } from '../../render.uc.ts'

export type TStreamCtxSslVars =
  | 'ssl_alpn_protocol'
  | 'ssl_cipher'
  | 'ssl_ciphers'
  | 'ssl_client_cert'
  | 'ssl_client_fingerprint'
  | 'ssl_client_i_dn'
  | 'ssl_client_raw_cert'
  | 'ssl_client_s_dn'
  | 'ssl_client_serial'
  | 'ssl_client_sigalg'
  | 'ssl_client_v_end'
  | 'ssl_client_v_remain'
  | 'ssl_client_v_start'
  | 'ssl_client_verify'
  | 'ssl_curve'
  | 'ssl_curves'
  | 'ssl_ech_outer_server_name'
  | 'ssl_ech_status'
  | 'ssl_protocol'
  | 'ssl_server_name'
  | 'ssl_session_id'
  | 'ssl_session_reused'
  | 'ssl_sigalg'

/// `stream` and `server` shared ctx

// prettier-ignore
export type TStreamAndServerSharedCtxSsl = {
  /**
   * @link https://www.iana.org/assignments/tls-extensiontype-values/tls-extensiontype-values.xhtml#alpn-protocol-ids
   * @link https://github.com/quicwg/base-drafts/wiki/ALPN-IDs-used-with-QUIC
   */
  ssl_alpn?:
    | TNginxValue<'h2 http/1.1'>
    | Array<TNginxValue<'h2' | 'http/1.1'>>

  ssl_certificate?: NginxMultiline<TNginxComplexValue<'/path/to/cert.pem' | '${ssl_server_name}.crt' | 'data:${ssl_server_name}.crt'>>
  /** @default 'off' */
  ssl_certificate_cache?:
    | TNginxValueBoolean<false>
    | TNginxValue<'max=1000 inactive=20s valid=1m'>
    | {
      max: TNginxValue<1000>
      /** @default '10s' */
      inactive?: TNginxValue<'10s', TNginxTime>
      /** @default '60s' */
      valid?: TNginxValue<'60s', TNginxTime>
    }
  /** @default 'off' */
  ssl_certificate_compression?: TNginxValueBoolean
  ssl_certificate_key?: NginxMultiline<TNginxComplexValue<'/path/to/key.pem' | '${ssl_server_name}.key' | 'data:${ssl_server_name}.key' | 'engine:_name_:_id_' | 'store:_scheme_:_id_'>>
  /**
    * @see `openssl ciphers`
    * @default 'HIGH:!aNULL:!MD5'
    */
  ssl_ciphers?: TNginxValue<'ALL:!aNULL:!EXPORT56:RC4+RSA:+HIGH:+MEDIUM:+LOW:+SSLv2:+EXP'>
  ssl_client_certificate?: TNginxValue<'/path/to/ca.pem'>
  ssl_conf_command?: NginxMultiline<
    | TNginxValue<'_name_ _value_' | 'Options PrioritizeChaCha' | 'Ciphersuites TLS_CHACHA20_POLY1305_SHA256'>
    | [name: TNginxValue<'_name_'>, value: TNginxValue<'_value_'>]
    | {
      name: TNginxValue<'_name_'>
      value: TNginxValue<'_value_'>
    }
  >
  ssl_crl?: TNginxValue<'/path/to/crl.pem'>
  ssl_dhparam?: TNginxValue<'/path/to/dhparam'>
  /** @defult 'auto' */
  ssl_ecdh_curve?:
    | TNginxValue<'auto' | 'prime256v1:secp384r1'>
    | MaybeArray<TNginxValue<'prime256v1' | 'secp384r1'>>
  ssl_ech_file?: TNginxValue<'/path/to/ECHConfig.pem'>
  /** @default '60s' */
  ssl_handshake_timeout?: TNginxValue<'60s', TNginxTime>
  // ssl_key_log?: TValue<'/path/to/keylogfile'>
  /** @default 'off' */
  ssl_ocsp?:
    | TNginxValueBoolean
    | 'leaf'
  /** @default 'off' */
  ssl_ocsp_cache?:
    | TNginxValueBoolean<false>
    | TNginxValue<'shared:_name_:_size_'>
    | {
      name: TNginxValue<'_name_'>
      size: TNginxValue<'1m', TNginxSize>
    }
  ssl_ocsp_responder?: TNginxValue<'http://ocsp.example.com/'>
  ssl_password_file?: TNginxValue<'/etc/keys/global.pass' | '/etc/keys/fifo'>
  /** @default 'off' */
  ssl_prefer_server_ciphers?: TNginxValueBoolean
  /** @default 'TLSv1.2 TLSv1.3' */
  ssl_protocols?:
    | TNginxValue<'TLSv1.2 TLSv1.3' | 'SSLv2 SSLv3 TLSv1 TLSv1.1 TLSv1.2 TLSv1.3'>
    | {
      tls13: boolean
      tls12: boolean
      tls11: boolean
      tls1: boolean
      ssl3: boolean
      ssl2: boolean
    }
  /** @default 'off' */
  ssl_reject_handshake?: TNginxValueBoolean
  /** @default 'none' */
  ssl_session_cache?:
    | TNginxValueBoolean<false>
    | 'none'
    | TNginxValue<'builtin:1000 shared:SSL:10m'>
    | RequiredAtLeastOneProperty<{
      /** @default 20480 */
      builtin?: true | TNginxValue<20480>
      shared?:
        | TNginxValue<'_name_:_size_'>
        | {
          name: TNginxValue<'_name_'>
          size: TNginxValue<'_size_'>
        }
    }>
  /** @see `openssl rand 80 > ticket.key` */
  ssl_session_ticket_key?: NginxMultiline<TNginxValue<'/path/to/ticket.key'>>
  /** @default 'on' */
  ssl_session_tickets?: TNginxValueBoolean
  /** @default '5m' */
  ssl_session_timeout?: TNginxValue<'5m', TNginxTime>
  /** @default 'off' */
  ssl_stapling?: TNginxValueBoolean
  /** @see `openssl ocsp` */
  ssl_stapling_file?: TNginxValue<'/path/to/file.der'>
  ssl_stapling_responder?: TNginxValue<'http://ocsp.example.com/'>
  /** @default 'off' */
  ssl_stapling_verify?: TNginxValueBoolean
  ssl_trusted_certificate?: TNginxValue<'/path/to/ca.pem'>
  /** @default 'off' */
  ssl_verify_client?:
    | TNginxValueBoolean
    | 'optional'
    | 'optional_no_ca'
  /** @default 1 */
  ssl_verify_depth?: TNginxValue<1>
}

const ctxShared: CtxSpec<TStreamAndServerSharedCtxSsl> = {
  ssl_alpn: (name, value) => directive(name, joinNonEmpty(toArray(value), ' ')),

  ssl_certificate_cache: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { max, inactive, valid, ...rest } = value
      guardNever(rest)

      // prettier-ignore
      return joinNonEmpty(
          [
            max,
            isDirectiveRenderableValue(inactive) ? `inactive=${inactive}}` : inactive,
            isDirectiveRenderableValue(valid) ? `valid=${valid}}` : valid
          ],
          ' ',
        )
    }),

  ssl_conf_command: (name, value) =>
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

  ssl_ecdh_curve: (name, value) => directive(name, isDirectiveRenderableValue(value) ? value : joinNonEmpty(value, ':')),

  ssl_ocsp_cache: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { name, size, ...rest } = value
      guardNever(rest)

      return joinWithEmpty(['shared', name, size], ':')
    }),

  ssl_protocols: (name, value) =>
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

  ssl_session_cache: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { builtin: builtinRaw, shared: sharedRaw, ...rest } = value
      guardNever(rest)

      const builtin = joinNonEmpty(['builtin', isBoolean(builtinRaw) ? null : builtinRaw], '=')

      // prettier-ignore
      const shared = isDirectiveRenderableValue(sharedRaw)
      ? sharedRaw
      : isNonNullable(sharedRaw)
        ? joinWithEmpty(['shared', sharedRaw.name, sharedRaw.size], ':')
        : sharedRaw

      return joinNonEmpty([builtin, shared], ' ')
    }),
}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxSsl = Prettify<
  & TStreamAndServerSharedCtxSsl
  & {

  }
>

export const streamServerCtxSsl: CtxSpec<TStreamServerCtxSsl> = ctxShared

/// `stream` ctx

// prettier-ignore
export type TStreamCtxSsl = Prettify<
  & TStreamAndServerSharedCtxSsl
  & {

  }
>

export const streamCtxSsl: CtxSpec<TStreamCtxSsl> = ctxShared
