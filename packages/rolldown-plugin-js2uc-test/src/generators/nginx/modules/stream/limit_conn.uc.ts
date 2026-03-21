/** @link https://nginx.org/ru/docs/stream/ngx_stream_limit_conn_module.html */

import type { Prettify } from 'ucode-tsutils'
import { guardNever, toArray, joinNonEmpty, joinWithEmpty } from 'loudash'
import type { NginxMultiline, TNginxSize, TNginxValue, TNginxComplexValue, TNginxValueBoolean } from '../../types.d.ts'
import { type CtxSpec, isDirectiveRenderableValue, directive } from '../../render.uc.ts'

export type TStreamCtxLimitConnVars = 'limit_conn_status'

/// `stream` and `server` shared ctx

// prettier-ignore
export type TStreamAndServerSharedCtxLimitConn = {
  limit_conn?: NginxMultiline<
    | TNginxValue<`limit_conn ${TStreamLimitConnZoneNameExample} 1`>
    | {
      name: TNginxValue<TStreamLimitConnZoneNameExample>
      value: TNginxValue<1>
    }
  >
  /** @default 'off' */
  limit_conn_dry_run?: TNginxValueBoolean
  /** @default 'error' */
  limit_conn_log_level?: 'info' | 'notice' | 'warn' | 'error'
}

type TStreamLimitConnZoneNameExample = 'addr'

const ctxShared: CtxSpec<TStreamAndServerSharedCtxLimitConn> = {
  limit_conn: (name, value) =>
    directive(
      name,
      map(toArray(value), (limit_conn) => {
        if (isDirectiveRenderableValue(limit_conn)) return limit_conn

        const { name, value, ...rest } = limit_conn
        guardNever(rest)

        return joinNonEmpty([name, value], ' ')
      }),
    ),
}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxLimitConn = Prettify<
  & TStreamAndServerSharedCtxLimitConn
  & {}
>

export const streamServerCtxLimitConn: CtxSpec<TStreamServerCtxLimitConn> = ctxShared

/// `stream` ctx

// prettier-ignore
export type TStreamCtxLimitConn = Prettify<
  & TStreamAndServerSharedCtxLimitConn
  & {
    limit_conn_zone?: NginxMultiline<
      | TNginxComplexValue<`$binary_remote_addr zone=${TStreamLimitConnZoneNameExample}:10m`>
      | {
        key: TNginxComplexValue<'binary_remote_addr'>
        name: TNginxValue<TStreamLimitConnZoneNameExample>
        size: TNginxValue<'10m', TNginxSize>
      }
    >
  }
>

export const streamCtxLimitConn: CtxSpec<TStreamCtxLimitConn> = {
  ...ctxShared,

  limit_conn_zone: (name, value) =>
    directive(
      name,
      map(toArray(value), (limit_conn_zone) => {
        if (isDirectiveRenderableValue(limit_conn_zone)) return limit_conn_zone

        const { key, name, size, ...rest } = limit_conn_zone
        guardNever(rest)

        return joinWithEmpty([key, `zone=${joinWithEmpty([name, size], ':')}`], ' ')
      }),
    ),
}
