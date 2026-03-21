/** @link https://nginx.org/ru/docs/stream/ngx_stream_core_module.html */

import type { Maybe, MaybeArray, Prettify } from 'ucode-tsutils'
import { entries, flow, guardNever, isBoolean, isNullable, isPlainObject, omit, toArray, joinNonEmpty, joinWithEmpty } from 'loudash'
import type { HostnamePortLike, IpPortLike, PortRangeExample, PortRangeLike, PortLike, IpZeroPortLike, HostnameExample } from 'ip-utils'
import {
  ctxWithResolver,
  ctxRequired,
  ctxWithErrorLog,
  type TCtxWithResolver,
  type TCtxRequired,
  type TCtxWithErrorLog,
} from './shared.uc.ts'
import type {
  NginxMultiline,
  TNginxSize,
  TNginxTime,
  TNginxValue,
  TNginxValueBoolean,
  TNginxValueUnixSocketExample,
  TNginxModules,
  TNginxModulesAll,
} from '../types.d.ts'
import { streamCtxAccess, streamServerCtxAccess, type TStreamCtxAccess, type TStreamServerCtxAccess } from './stream/access.uc.ts'
import { streamServerCtxAcme, type TStreamServerCtxAcme } from './stream/acme.uc.ts'
import { streamCtxGeo, type TStreamCtxGeo } from './stream/geo.uc.ts'
import { streamCtxGeoip2, type TStreamCtxGeoip2 } from './stream/geoip2.uc.ts'
import { streamCtxJs, streamServerCtxJs, type TStreamCtxJs, type TStreamServerCtxJs } from './stream/js.uc.ts'
import {
  streamCtxLimitConn,
  streamServerCtxLimitConn,
  type TStreamCtxLimitConn,
  type TStreamServerCtxLimitConn,
} from './stream/limit_conn.uc.ts'
import { streamCtxLog, streamServerCtxLog, type TStreamCtxLog, type TStreamServerCtxLog } from './stream/log.uc.ts'
import { streamCtxMap, type TStreamCtxMap } from './stream/map.uc.ts'
import { streamCtxPass, streamServerCtxPass, type TStreamCtxPass, type TStreamServerCtxPass } from './stream/pass.uc.ts'
import { streamCtxProxy, streamServerCtxProxy, type TStreamCtxProxy, type TStreamServerCtxProxy } from './stream/proxy.uc.ts'
import { streamCtxRealIp, streamServerCtxRealIp, type TStreamCtxRealIp, type TStreamServerCtxRealIp } from './stream/realip.uc.ts'
import { streamServerCtxReturn, type TStreamServerCtxReturn } from './stream/return.uc.ts'
import { streamServerCtxSet, type TStreamServerCtxSet } from './stream/set.uc.ts'
import { streamCtxSplitClients, type TStreamCtxSplitClients } from './stream/split_clients.uc.ts'
import {
  streamCtxSslPreread,
  streamServerCtxSslPreread,
  type TStreamCtxSslPreread,
  type TStreamServerCtxSslPreread,
} from './stream/ssl_preread.uc.ts'
import { streamCtxSsl, streamServerCtxSsl, type TStreamCtxSsl, type TStreamServerCtxSsl } from './stream/ssl.uc.ts'
import { streamCtxUpstream, type TStreamCtxUpstream } from './stream/upstream.uc.ts'
import { context, type CtxSpec, boolVal, isDirectiveRenderableValue, directive } from '../render.uc.ts'

export type * from './stream/access.uc.ts'
export type * from './stream/geo.uc.ts'
export type * from './stream/geoip2.uc.ts'
export type * from './stream/js.uc.ts'
export type * from './stream/limit_conn.uc.ts'
export type * from './stream/log.uc.ts'
export type * from './stream/map.uc.ts'
export type * from './stream/pass.uc.ts'
export type * from './stream/realip.uc.ts'
export type * from './stream/return.uc.ts'
export type * from './stream/set.uc.ts'
export type * from './stream/upstream.uc.ts'

// type MakeVar<T extends string> = `$${T}`
// type Var = MakeVar<'zxc' | 'asd'>
// LiteralUnion<Var>

export type TStreamCtxVars =
  | 'binary_remote_addr'
  | 'bytes_received'
  | 'bytes_sent'
  | 'connection'
  | 'hostname'
  | 'msec'
  | 'nginx_version'
  | 'pid'
  | 'protocol'
  | 'proxy_protocol_addr'
  | 'proxy_protocol_port'
  | 'proxy_protocol_server_addr'
  | 'proxy_protocol_server_port'
  // https://nginx.org/ru/docs/stream/ngx_stream_core_module.html#:~:text=%24proxy_protocol_tlv_
  | `proxy_protocol_tlv_${string}`
  | 'remote_addr'
  | 'remote_port'
  | 'server_addr'
  | 'server_port'
  | 'session_time'
  | 'status'
  | 'time_iso8601'
  | 'time_local'

/// `stream` and `server` shared ctx

// prettier-ignore
export type TStreamAndServerSharedCtx = Prettify<
  & TCtxWithResolver
  & {
    /** @default '16k' */
    preread_buffer_size?: TNginxValue<'16k', TNginxSize>
    /** @default '30s' */
    preread_timeout?: TNginxValue<'30s', TNginxTime>
    /** @default '30s' */
    proxy_protocol_timeout?: TNginxValue<'30s', TNginxTime>
    /** @default 'on' */
    tcp_nodelay?: TNginxValueBoolean
  }
>

const ctxShared: CtxSpec<TStreamAndServerSharedCtx> = {
  ...ctxWithResolver,
}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtx<Modules extends Pick<TNginxModules, 'debug' | 'zlib' | 'streamRealIp' | 'streamSsl' | 'streamSslPreread' | 'streamAcme' | 'streamJs' | 'listenTransparentPatch' | 'proxySocketMarkPatch'>> = Prettify<
  & TCtxRequired
  & TCtxWithErrorLog<Modules>
  & TStreamAndServerSharedCtx

  & {
    server_name?: MaybeArray<TNginxValue>
    listen?: NginxMultiline<
      | TStreamServerListenAddr
      | {
          addr: TStreamServerListenAddr
          default_server?: boolean
          ssl?: boolean
          udp?: boolean
          proxy_protocol?: boolean
          // setfib?: number
          fastopen?: number
          /** @default 511  -1 */
          backlog?: TNginxValue<511, number>
          rcvbuf?: TNginxSize
          sndbuf?: TNginxSize
          // accept_filter?: unknown
          deferred?: boolean
          bind?: boolean
          ipv6only?: boolean
          reuseport?: boolean
          so_keepalive?:
            | boolean
            | [keepidle: TNginxTime, keepintvl: Maybe<TNginxTime>, keepcnt: Maybe<TNginxTime>]
            | [keepidle: Maybe<TNginxTime>, keepintvl: TNginxTime, keepcnt: Maybe<TNginxTime>]
            | [keepidle: Maybe<TNginxTime>, keepintvl: Maybe<TNginxTime>, keepcnt: TNginxTime]
        }
        & (
          Modules['listenTransparentPatch'] extends true
            ? { transparent?: true }
            : {}
        )
    >
  }

  & TStreamServerCtxAccess
  & (
    Modules['streamAcme'] extends true
      ? TStreamServerCtxAcme
      : {}
  )
  & TStreamServerCtxLimitConn
  & (
    Modules['streamJs'] extends true
      ? TStreamServerCtxJs
      : {}
  )
  & TStreamServerCtxLog<Modules>
  & TStreamServerCtxPass
  & TStreamServerCtxProxy<Modules>
  & (
    Modules['streamRealIp'] extends true
      ? TStreamServerCtxRealIp
      : {}
  )
  & TStreamServerCtxReturn
  & TStreamServerCtxSet
  & (
    Modules['streamSsl'] extends true
      ? TStreamServerCtxSsl
      : {}
  )
  & (
    Modules['streamSslPreread'] extends true
      ? TStreamServerCtxSslPreread
      : {}
  )
>

export type TStreamServerListenAddr =
  | TNginxValue<`${'*' | HostnameExample | Ip4Example | Ip4ZeroExample | `[${Ip6Example | Ip6ZeroExample}]`}:${PortRangeExample}`>
  | TNginxValue<TNginxValueUnixSocketExample>
  | TNginxValue<PortLike | PortRangeLike | IpPortLike | IpZeroPortLike | HostnamePortLike>

const streamServerCtx: CtxSpec<TStreamServerCtx<TNginxModulesAll>> = {
  ...ctxRequired,
  ...ctxWithErrorLog,
  ...ctxShared,

  ...streamServerCtxAccess,
  ...streamServerCtxAcme,
  ...streamServerCtxJs,
  ...streamServerCtxLimitConn,
  ...streamServerCtxLog,
  ...streamServerCtxPass,
  ...streamServerCtxProxy,
  ...streamServerCtxRealIp,
  ...streamServerCtxReturn,
  ...streamServerCtxSet,
  ...streamServerCtxSsl,
  ...streamServerCtxSslPreread,

  server_name: (name, value) => directive(name, joinNonEmpty(toArray(value), ' ')),

  listen: (name, value) =>
    directive(
      name,
      map(toArray(value), (listen) => {
        if (isDirectiveRenderableValue(listen)) return listen

        const addr = isPlainObject(listen) ? listen.addr : listen

        return flow(
          () => (isPlainObject(listen) ? omit(listen, ['addr']) : {}),
          (_) =>
            map(entries(_), ([key, val]) => {
              if (isNullable(val)) return null

              switch (key) {
                case 'default_server':
                case 'ssl':
                case 'udp':
                case 'proxy_protocol':
                case 'deferred':
                case 'bind':
                case 'reuseport':
                case 'transparent':
                  return boolVal(val, key)
                // case 'setfib':
                case 'fastopen':
                case 'backlog':
                case 'rcvbuf':
                case 'sndbuf':
                  // case 'accept_filter':
                  // prettier-ignore
                  return isDirectiveRenderableValue(val)
                    ? boolVal(!!val, `${key}=${val}`)
                    : guardNever(val)
                case 'ipv6only':
                  // prettier-ignore
                  return `${key}=${boolVal(val, 'on', 'off')}`
                case 'so_keepalive':
                  // prettier-ignore
                  return isBoolean(val)
                    ? `${key}=${boolVal(val, 'on', 'off')}`
                    : joinWithEmpty(val, ':')
                default:
                  return guardNever(key)
              }
            }),
          (opts) => joinNonEmpty([addr, ...opts], ''),
        )()
      }),
    ),
}

/// `stream` ctx

// prettier-ignore
export type TStreamCtx<Modules extends Pick<TNginxModules, 'debug' | 'zlib' | 'streamRealIp' | 'streamSsl' | 'streamSslPreread' | 'streamGeoip2' | 'streamAcme' | 'streamJs' | 'listenTransparentPatch' | 'proxySocketMarkPatch'>> = Prettify<
  & TCtxRequired
  & TCtxWithErrorLog<TNginxModules>
  & TStreamAndServerSharedCtx

  & {
    server?: NginxMultiline<TStreamServerCtx<Modules>>
    /** @default 32 | 64 | 128 */
    server_names_hash_bucket_size?: TNginxValue<32 | 64 | 128, TNginxSize>
    /** @default 512 */
    server_names_hash_max_size?: TNginxValue<512, TNginxSize>
    /** @default 1024 */
    variables_hash_max_size?: TNginxValue<1024, TNginxSize>
  }

  & TStreamCtxAccess
  & TStreamCtxGeo
  & (
    Modules['streamGeoip2'] extends true
      ? TStreamCtxGeoip2
      : {}
  )
  & (
    Modules['streamJs'] extends true
      ? TStreamCtxJs
      : {}
  )
  & TStreamCtxLimitConn
  & TStreamCtxLog<Modules>
  & TStreamCtxMap
  & TStreamCtxPass
  & TStreamCtxProxy<Modules>
  & (
    Modules['streamRealIp'] extends true
      ? TStreamCtxRealIp
      : {}
  )

  // & TStreamCtxJs
  & TStreamCtxSplitClients
  & (
    Modules['streamSsl'] extends true
      ? TStreamCtxSsl
      : {}
  )
  & (
    Modules['streamSslPreread'] extends true
      ? TStreamCtxSslPreread
      : {}
  )
  & TStreamCtxUpstream
>

export const streamCtx: CtxSpec<TStreamCtx<TNginxModulesAll>> = {
  ...ctxRequired,
  ...ctxWithErrorLog,
  ...ctxShared,

  ...streamCtxAccess,
  ...streamCtxGeo,
  ...streamCtxGeoip2,
  ...streamCtxJs,
  ...streamCtxLimitConn,
  ...streamCtxLog,
  ...streamCtxMap,
  ...streamCtxPass,
  ...streamCtxProxy,
  ...streamCtxRealIp,
  ...streamCtxSplitClients,
  ...streamCtxSsl,
  ...streamCtxSslPreread,
  ...streamCtxUpstream,

  server: (name, ctx, depth) => context(name, ctx, streamServerCtx, depth + 1),
}

/// `main` ctx

export type TMainCtxStream<
  Modules extends Pick<
    TNginxModules,
    | 'debug'
    | 'zlib'
    | 'streamRealIp'
    | 'streamSsl'
    | 'streamSslPreread'
    | 'streamGeoip2'
    | 'streamAcme'
    | 'streamJs'
    | 'listenTransparentPatch'
    | 'proxySocketMarkPatch'
  >,
> = Prettify<{
  stream?: NginxMultiline<TStreamCtx<Modules>>
}>

export const mainCtxStream: CtxSpec<TMainCtxStream<TNginxModulesAll>> = {
  stream: (name, ctx, depth) => context(name, ctx, streamCtx, depth + 1),
}
