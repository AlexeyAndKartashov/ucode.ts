/** @link https://nginx.org/ru/docs/stream/ngx_stream_realip_module.html */

import type { CidrLike } from 'ip-utils'
import type { CtxSpec } from '../../render.uc.ts'
import type { NginxMultiline, TNginxValue } from '../../types.d.ts'

export type TStreamCtxRealIpVars = 'realip_remote_addr' | 'realip_remote_port'

/// `stream` and `server` shared ctx

export type TStreamAndServerSharedCtxRealIp = {
  set_real_ip_from?: NginxMultiline<TStreamRealIpAddr>
}

export type TStreamRealIpAddr = TNginxValue<IpLike | CidrLike> | 'unix:'

const ctxShared: CtxSpec<TStreamAndServerSharedCtxRealIp> = {}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxRealIp =
  & TStreamAndServerSharedCtxRealIp
  & {}

export const streamServerCtxRealIp: CtxSpec<TStreamServerCtxRealIp> = ctxShared

/// `stream` ctx

// prettier-ignore
export type TStreamCtxRealIp =
  & TStreamAndServerSharedCtxRealIp
  & {}

export const streamCtxRealIp: CtxSpec<TStreamCtxRealIp> = ctxShared
