/** @link https://nginx.org/ru/docs/stream/ngx_http_access_module.html */

import type { CidrLike } from 'ip-utils'
import type { CtxSpec } from '../../render.uc.ts'
import type { NginxMultiline, TNginxValue } from '../../types.d.ts'

export type THttpCtxAccessVars = never

export type THttpSharedCtxAccess = {
  allow?: NginxMultiline<THttpAccessAddr>
  deny?: NginxMultiline<THttpAccessAddr>
}

export type THttpAccessAddr = TNginxValue<IpLike | CidrLike> | 'unix:' | 'all'

const ctxShared: CtxSpec<THttpSharedCtxAccess> = {}

/// `limit_except` ctx

// prettier-ignore
export type THttpServerLocationLimitExceptCtxAccess =
  & THttpSharedCtxAccess
  & {}

export const httpServerLocationLimitExceptCtxAccess: CtxSpec<THttpServerLocationLimitExceptCtxAccess> = ctxShared

/// `location` ctx

// prettier-ignore
export type THttpServerLocationCtxAccess =
  & THttpSharedCtxAccess
  & {}

export const httpServerLocationCtxAccess: CtxSpec<THttpServerLocationCtxAccess> = ctxShared

/// `server` ctx

// prettier-ignore
export type THttpServerCtxAccess =
  & THttpSharedCtxAccess
  & {}

export const httpServerCtxAccess: CtxSpec<THttpServerCtxAccess> = ctxShared

/// `http` ctx

// prettier-ignore
export type THttpCtxAccess =
  & THttpSharedCtxAccess
  & {}

export const httpCtxAccess: CtxSpec<THttpCtxAccess> = ctxShared
