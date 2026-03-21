/** @link https://nginx.org/ru/docs/http/ngx_http_core_module.html */

import type { Prettify } from 'ucode-tsutils'
import { ctxRequired, ctxWithErrorLog, type TCtxRequired, type TCtxWithErrorLog } from './shared.uc.ts'
import type { NginxMultiline, TNginxModules, TNginxModulesAll } from '../types.d.ts'
import { context, type CtxSpec } from '../render.uc.ts'
import { httpServerCtxAcme, type THttpServerCtxAcme } from './http/acme.uc.ts'
import {
  ctxHttpAndServerShared,
  ctxHttpAndServerAndLocationShared,
  type THttpAndServerAndLocationCtxShared,
  type THttpAndServerCtxShared,
} from './http.shared.uc.ts'
import { httpServerCtxLocation, type THttpServerCtxLocation } from './http.location.uc.ts'
import { httpServerCtxAccess, type THttpServerCtxAccess } from './http/access.uc.ts'
import { httpServerCtxJs, type THttpServerCtxJs } from './http/js.uc.ts'

/// `server` ctx

// prettier-ignore
export type THttpServerCtx<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpJs'>> = Prettify<
  & TCtxRequired
  & TCtxWithErrorLog<Modules>
  & THttpAndServerCtxShared
  & THttpAndServerAndLocationCtxShared

  & THttpServerCtxLocation<Modules>
  & THttpServerCtxAccess
  & (
    Modules['httpJs'] extends true
      ? THttpServerCtxJs
      : {}
  )
  & (
    Modules['httpAcme'] extends true
      ? THttpServerCtxAcme
      : {}
  )
>

const httpServerCtx: CtxSpec<THttpServerCtx<TNginxModulesAll>> = {
  ...ctxRequired,
  ...ctxWithErrorLog,
  ...ctxHttpAndServerShared,
  ...ctxHttpAndServerAndLocationShared,

  ...httpServerCtxLocation,
  ...httpServerCtxAccess,
  ...httpServerCtxJs,
  ...httpServerCtxAcme,
}

/// `http` ctx

export type THttpCtxServer<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpJs'>> = {
  server?: NginxMultiline<THttpServerCtx<Modules>>
}

export const httpCtxServer: CtxSpec<THttpCtxServer<TNginxModulesAll>> = {
  server: (name, ctx, depth) => context(name, ctx, httpServerCtx, depth + 1),
}
