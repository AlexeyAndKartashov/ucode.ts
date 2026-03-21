/** @link https://nginx.org/ru/docs/http/ngx_http_core_module.html */

import type { Prettify } from 'ucode-tsutils'
import { ctxRequired, ctxWithErrorLog, type TCtxRequired, type TCtxWithErrorLog } from './shared.uc.ts'
import type { NginxMultiline, TNginxModules, TNginxModulesAll } from '../types.d.ts'
import { context, type CtxSpec } from '../render.uc.ts'

export type TMailCtxVars = never

/// `mail` ctx

// prettier-ignore
export type TMailCtx<Modules extends TNginxModules> = Prettify<
  & TCtxRequired
  & TCtxWithErrorLog<Modules>
  & {}
>

const mailCtx: CtxSpec<TMailCtx<TNginxModulesAll>> = {
  ...ctxRequired,
  ...ctxWithErrorLog,
}

/// `main` ctx

export type TMainCtxMail<Modules extends TNginxModules> = {
  mail?: NginxMultiline<TMailCtx<Modules>>
}

export const mainCtxMail: CtxSpec<TMainCtxMail<TNginxModulesAll>> = {
  mail: (name, ctx, depth) => context(name, ctx, mailCtx, depth + 1),
}
