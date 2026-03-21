/** @link https://nginx.org/ru/docs/stream/ngx_stream_upstream_module.html */

import type { Prettify } from 'ucode-tsutils'
import { entries, flow, guardNever, isBoolean, isNullable, isPlainObject, omit, toArray, joinNonEmpty } from 'loudash'
import type { HostnameExample, HostnameLike, HostnamePortLike, IpPortLike, PortExample } from 'ip-utils'
import type {
  NginxMultiline,
  TNginxComplexValue,
  TNginxSize,
  TNginxValue,
  TNginxTime,
  TNginxVarUsageExample,
  TNginxValueUnixSocketExample,
} from '../../types.d.ts'
import { ctxWithResolver, ctxRequired, type TCtxWithResolver, type TCtxRequired } from '../shared.uc.ts'
import { context, type CtxSpec, boolVal, isDirectiveRenderableValue, directive, directiveStmt } from '../../render.uc.ts'

export type TStreamUpstreamCtxVars =
  | 'upstream_addr'
  | 'upstream_bytes_received'
  | 'upstream_bytes_sent'
  | 'upstream_connect_time'
  | 'upstream_first_byte_time'
  // | 'upstream_last_addr'
  | 'upstream_session_time'

/// `upstream` ctx

// prettier-ignore
export type TStreamUpstreamCtx = Prettify<
  & TCtxRequired
  & TCtxWithResolver

  & {
    name: TNginxValue
    server: NginxMultiline<
      | TStreamUpstreamServer
      | {
        addr: TStreamUpstreamServer
        /** @default 1 */
        weight?: TNginxValue<1, number>
        /** @default 0 */
        max_conns?: TNginxValue<0, number>
        /** @default 1 */
        max_fails?: TNginxValue<1, number>
        /** @default '10s' */
        fail_timeout?: TNginxValue<'10s', TNginxTime>
        backup?: boolean
        down?: boolean
        resolve?: boolean
        service?: TNginxValue<'http' | '_http._tcp' | 'server1.backend'>
        /** @default 0 */
        slow_start?: TNginxValue<0, TNginxTime>
      }
    >
    zone?:
      | TStreamUpstreamZoneName
      | {
        name: TStreamUpstreamZoneName
        size?: TNginxSize
      }
    // state?: TValue<'/var/lib/nginx/state/servers.conf'>
    hash?:
      | TStreamUpstreamHashKey
      | {
        key: TStreamUpstreamHashKey
        consistent?: boolean
      }
    least_conn?: boolean
    // least_time?:
    //   | TStreamUpstreamLeastTime
    //   | {
    //     type: TStreamUpstreamLeastTime
    //     inflight?: boolean
    //   }
    random?:
      | boolean
      | {
        two: true
        /** @default 'least_conn' */
        method?:
          | 'least_conn'
          // | 'least_time'
          // | {
          //   least_time: TStreamUpstreamLeastTime
          // }
      }
  }
>

export type TStreamUpstreamZoneName = TNginxValue<'upstream_dynamic'>
export type TStreamUpstreamHashKey = TNginxComplexValue<TNginxVarUsageExample<'remote_addr'>>
// type TStreamUpstreamLeastTime = 'connect' | 'first_byte' | 'last_byte'

export type TStreamUpstreamServer =
  | TNginxValue<`${HostnameExample | Ip4Example | `[${Ip6Example}]`}:${PortExample}`>
  | TNginxValue<TNginxValueUnixSocketExample>
  | TNginxValue<HostnameLike | IpPortLike | HostnamePortLike>

export const streamUpstreamCtx: CtxSpec<TStreamUpstreamCtx> = {
  ...ctxRequired,
  ...ctxWithResolver,

  server: (name, value) =>
    directive(
      name,
      map(toArray(value), (server) => {
        if (isDirectiveRenderableValue(server)) return server

        const addr = isPlainObject(server) ? server.addr : server

        return flow(
          () => (isPlainObject(server) ? omit(server, ['addr']) : {}),
          (_) =>
            map(entries(_), ([key, val]) => {
              if (isNullable(val)) return null

              switch (key) {
                case 'weight':
                case 'max_conns':
                case 'max_fails':
                case 'fail_timeout':
                case 'slow_start':
                case 'service':
                  return isDirectiveRenderableValue(val) ? boolVal(!!val, `${key}=${val}`) : guardNever(val)
                case 'backup':
                case 'down':
                case 'resolve':
                  return boolVal(val, key)
                default:
                  return guardNever(key)
              }
            }),
          (opts) => joinNonEmpty([addr, ...opts], ' '),
        )()
      }),
    ),

  zone: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { name, size, ...rest } = value
      guardNever(rest)

      return joinNonEmpty([name, size], '')
    }),

  hash: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { key, consistent, ...rest } = value
      guardNever(rest)

      return joinNonEmpty([name, boolVal(consistent, 'consistent')], ' ')
    }),

  least_conn: (name, value) => directiveStmt(name, value),

  random: (name, value) => {
    if (isBoolean(value)) return directiveStmt(name, value)

    const { two, method, ...rest } = value
    guardNever(rest)

    // prettier-ignore
    return two
      ? directive(name, joinNonEmpty(['two', method], ' '))
      : directiveStmt(name, true)
  },
}

/// `stream` ctx

export type TStreamCtxUpstream = {
  upstream?: NginxMultiline<TStreamUpstreamCtx>
}

export const streamCtxUpstream: CtxSpec<TStreamCtxUpstream> = {
  upstream: (name, ctx, depth) => context(name, ctx, streamUpstreamCtx, depth + 1),
}
