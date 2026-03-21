/** @link https://angie.software/angie/docs/configuration/modules/http/http_acme/ */

import type { IpPortLike, PortLike } from 'ip-utils'
import { entries, joinNonEmpty, flow, guardNever, isBoolean, isNullable, isString, toArray } from 'loudash'
import type { NginxMultiline, TNginxComplexValue, TNginxTime, TNginxValue, TNginxValueBoolean } from '../../types.d.ts'
import { type CtxSpec, boolVal, directive, isDirectiveRenderableValue } from '../../render.uc.ts'

type TAcmeClientNameExample = 'example'

export type THttpCtxAcmeVars =
  | `acme_cert_${string}` // TAcmeClientNameExample
  | `acme_cert_key_${string}` // TAcmeClientNameExample
  | 'acme_hook_challenge'
  | 'acme_hook_client'
  | 'acme_hook_domain'
  | 'acme_hook_keyauth'
  | 'acme_hook_name'
  | 'acme_hook_token'

/// `location` ctx
export type THttpServerLocationCtxAcme = {
  acme_hook?:
    | TNginxComplexValue<`${TAcmeClientNameExample} /acme_hook/$acme_hook_name?domain=$acme_hook_domain&key=$acme_hook_keyauth`>
    | {
        name: TNginxValue<TAcmeClientNameExample>
        uri?: TNginxComplexValue<'/acme_hook/$acme_hook_name?domain=$acme_hook_domain&key=$acme_hook_keyauth'>
      }
}

export const httpServerLocationCtxAcme: CtxSpec<THttpServerLocationCtxAcme> = {
  acme_hook: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { name, uri, ...rest } = value
      guardNever(rest)

      return joinNonEmpty([name, isDirectiveRenderableValue(uri) ? `uri=${uri}` : uri], ' ')
    }),
}

/// `server` ctx

// prettier-ignore
export type THttpServerCtxAcme = {
  acme?: NginxMultiline<TNginxValue<'<name>' | 'rsa' | 'ecdsa'>>
}

export const httpServerCtxAcme: CtxSpec<THttpServerCtxAcme> = {}

/// `http` ctx

// prettier-ignore
export type THttpCtxAcme = {
  acme_client?: NginxMultiline<
    | TNginxValue<`acme_client ${TAcmeClientNameExample} https://acme-v02.api.letsencrypt.org/directory`>
    | {
      name: TNginxValue<TAcmeClientNameExample>
      uri: TNginxValue<'https://acme-v02.api.letsencrypt.org/directory' | 'https://acme-staging-v02.api.letsencrypt.org/directory'>
      /** @default 'on' */
      enabled?: TNginxValueBoolean
      /** @default 'ecdsa */
      key_type?: 'rsa' | 'ecdsa'
      /** @default 256 ('ecdsa') | 2048 ('rsa') */
      key_bits?: number
      email?: TNginxValue<'mail-for-ca-account@example.com'>
      /**
       * bytes
       * @default 8192
       */
      max_cert_size?: number
      /** @default '30d' */
      renew_before_expiry?: TNginxValue<'30d', TNginxTime>
      renew_on_load?: boolean
      /** @default '2h' */
      retry_after_error?:
        | TNginxValueBoolean<false>
        | TNginxValue<'2h', TNginxTime>
      /** @default 'http' */
      challenge?: 'dns' | 'http'
      account_key?: TNginxValue<'/path/to/key.pem'>
    }
  >

  acme_client_path?: TNginxValue<'/path/to/certs/dir/'>
  acme_dns_port?: THttpAcmePort
  acme_http_port?: THttpAcmePort
}

export type THttpAcmePort = TNginxValue<PortLike | IpPortLike>

export const httpCtxAcme: CtxSpec<THttpCtxAcme> = {
  acme_client: (name, value) =>
    directive(
      name,
      map(toArray(value), (opts) => {
        if (isDirectiveRenderableValue(opts)) return opts

        const { name, uri, ...restOpts } = opts

        return flow(
          () => restOpts,
          (_) =>
            map(entries(_), ([key, val]) => {
              if (isNullable(val)) return val

              switch (key) {
                case 'enabled': {
                  // prettier-ignore
                  const v = isBoolean(val)
                    ? boolVal(val, 'on', 'off')
                    : isString(val)
                      ? val
                      : guardNever(val)

                  return `${key}=${v}`
                }
                case 'key_type':
                case 'key_bits':
                case 'email':
                case 'max_cert_size':
                case 'renew_before_expiry':
                case 'challenge':
                case 'account_key':
                  return isDirectiveRenderableValue(val) ? boolVal(!!val, `${key}=${val}`) : guardNever(val)
                case 'renew_on_load':
                  return isBoolean(val) ? key : guardNever(val)
                case 'retry_after_error':
                  // prettier-ignore
                  const v = isBoolean(val)
                    ? boolVal(val, 'on', 'off')
                    : isDirectiveRenderableValue(val)
                      ? val
                      : guardNever(val)

                  return `${key}=${v}`
                default:
                  return guardNever(key)
              }
            }),
          (opts) => joinNonEmpty([name, uri, ...opts], ' '),
        )()
      }),
    ),
}
