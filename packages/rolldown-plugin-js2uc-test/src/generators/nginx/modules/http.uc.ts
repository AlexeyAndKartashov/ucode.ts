/** @link https://nginx.org/ru/docs/http/ngx_http_core_module.html */

import type { Prettify } from 'ucode-tsutils'
import { ctxRequired, ctxWithErrorLog, type TCtxRequired, type TCtxWithErrorLog } from './shared.uc.ts'
import type { NginxMultiline, TNginxModules, TNginxModulesAll } from '../types.d.ts'
import { context, type CtxSpec } from '../render.uc.ts'
import { httpCtxAcme, type THttpCtxAcme } from './http/acme.uc.ts'
import {
  ctxHttpAndServerAndLocationShared,
  ctxHttpAndServerShared,
  type THttpAndServerAndLocationCtxShared,
  type THttpAndServerCtxShared,
} from './http.shared.uc.ts'
import { httpCtxServer, type THttpCtxServer } from './http.server.uc.ts'
import { httpCtxAccess, type THttpCtxAccess } from './http/access.uc.ts'
import { httpCtxJs, type THttpCtxJs } from './http/js.uc.ts'
import { httpCtxGeoip2, type THttpCtxGeoip2 } from './http/geoip2.uc.ts'

export type * from './http.shared.uc.ts'
export type * from './http.server.uc.ts'
export type * from './http.location.uc.ts'
export type * from './http/access.uc.ts'
export type * from './http/acme.uc.ts'
export type * from './http/js.uc.ts'

export type THttpCtxVars = never

/// `http` ctx

// prettier-ignore
export type THttpCtx<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpGeoip2' | 'httpJs'>> = Prettify<
  & TCtxRequired
  & TCtxWithErrorLog<Modules>
  & THttpAndServerCtxShared
  & THttpAndServerAndLocationCtxShared

  & THttpCtxServer<Modules>
  & THttpCtxAccess

  & (
    Modules['httpAcme'] extends true
    ? THttpCtxAcme
    : {}
  )
  & (
    Modules['httpGeoip2'] extends true
    ? THttpCtxGeoip2
    : {}
  )
  & (
    Modules['httpJs'] extends true
      ? THttpCtxJs
      : {}
  )
>

const httpCtx: CtxSpec<THttpCtx<TNginxModulesAll>> = {
  ...ctxRequired,
  ...ctxWithErrorLog,
  ...ctxHttpAndServerShared,
  ...ctxHttpAndServerAndLocationShared,

  ...httpCtxServer,
  ...httpCtxAccess,
  ...httpCtxGeoip2,
  ...httpCtxAcme,
  ...httpCtxJs,
}

/// `main` ctx

export type TMainCtxHttp<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpGeoip2' | 'httpJs'>> = {
  http?: NginxMultiline<THttpCtx<Modules>>
}

export const mainCtxHttp: CtxSpec<TMainCtxHttp<TNginxModulesAll>> = {
  http: (name, ctx, depth) => context(name, ctx, httpCtx, depth + 1),
}
