/** @link https://nginx.org/ru/docs/stream/ngx_stream_access_module.html */

import type { CidrLike } from 'ip-utils'
import type { NginxMultiline, TNginxValue } from '../../types.d.ts'
import type { CtxSpec } from '../../render.uc.ts'

export type TStreamCtxAccessVars = never

/// `stream` and `server` shared ctx

export type TStreamAndServerSharedCtxAccess = {
  allow?: NginxMultiline<TStreamAccessAddr>
  deny?: NginxMultiline<TStreamAccessAddr>
}

export type TStreamAccessAddr = TNginxValue<IpLike | CidrLike> | 'unix:' | 'all'

const ctxShared: CtxSpec<TStreamAndServerSharedCtxAccess> = {}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxAccess =
  & TStreamAndServerSharedCtxAccess
  & {}

export const streamServerCtxAccess: CtxSpec<TStreamServerCtxAccess> = ctxShared

/// `stream` ctx

// prettier-ignore
export type TStreamCtxAccess =
  & TStreamAndServerSharedCtxAccess
  & {}

export const streamCtxAccess: CtxSpec<TStreamCtxAccess> = ctxShared
