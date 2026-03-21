/** @link https://nginx.org/ru/docs/http/ngx_http_core_module.html */

import type { Prettify } from 'ucode-tsutils'
import { mapJoinNonEmpty, toArray } from 'loudash'
import { ctxRequired, ctxWithErrorLog, type TCtxRequired, type TCtxWithErrorLog } from './shared.uc.ts'
import type { NginxMultiline, TNginxModules, TNginxModulesAll, TNginxValue } from '../types.d.ts'
import { context, type CtxSpec } from '../render.uc.ts'
import { httpServerLocationCtxAcme, type THttpServerLocationCtxAcme } from './http/acme.uc.ts'
import {
  ctxHttpAndServerAndLocationShared,
  ctxHttpWithRaw,
  type TCtxHttpWithRaw,
  type THttpAndServerAndLocationCtxShared,
} from './http.shared.uc.ts'
import type { THttpMethod } from './http.types.d.ts'
import {
  httpServerLocationCtxAccess,
  httpServerLocationLimitExceptCtxAccess,
  type THttpServerLocationCtxAccess,
  type THttpServerLocationLimitExceptCtxAccess,
} from './http/access.uc.ts'
import {
  httpServerLocationCtxJs,
  httpServerLocationLimitExceptCtxJs,
  type THttpServerLocationCtxJs,
  type THttpServerLocationLimitExceptCtxJs,
} from './http/js.uc.ts'

/// `limit_except` ctx

// prettier-ignore
export type THttpServerLocationLimitExceptCtx<Modules extends Pick<TNginxModules, 'httpJs'>> = Prettify<
  & {
    method: THttpMethod
  }
  & TCtxHttpWithRaw
  & THttpServerLocationLimitExceptCtxAccess
  & (
    Modules['httpJs'] extends true
      ? THttpServerLocationLimitExceptCtxJs
      : {}
  )
>

const httpServerLocationLimitExceptCtx: CtxSpec<THttpServerLocationLimitExceptCtx<TNginxModulesAll>> = {
  ...ctxHttpWithRaw,
  ...httpServerLocationLimitExceptCtxAccess,
  ...httpServerLocationLimitExceptCtxJs,
}

/// `location` ctx

// prettier-ignore
export type THttpServerLocationBaseCtx<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpJs'>> = Prettify<
  & TCtxRequired
  & TCtxWithErrorLog<Modules>
  & THttpAndServerAndLocationCtxShared

  & THttpServerLocationCtxAccess

  & {
    limit_except?: THttpServerLocationLimitExceptCtx<Modules>
  }

  & (
    Modules['httpAcme'] extends true
      ? THttpServerLocationCtxAcme
      : {}
  )
  & (
    Modules['httpJs'] extends true
      ? THttpServerLocationCtxJs
      : {}
  )
>

// prettier-ignore
export type THttpServerLocationUriCtx<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpJs'>> = Prettify<
  & THttpServerLocationBaseCtx<Modules>
  & {
    target: TNginxValue<'/uri-prefix' | '= /exact-uri' | '~* /regexp-case-insensitive-uri-prefix' | '~ /regexp-case-sensitive-uri-prefix' | '^~ /skip-futher-regexp-search-uri-prefix', `${'' | '= ' | '~* ' | '~ ' | '^~ '}/${any}`>
    location?: NginxMultiline<THttpServerLocationUriCtx<Modules>>
  }
>

// prettier-ignore
export type THttpServerLocationNamedCtx<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpJs'>> = Prettify<
  & THttpServerLocationBaseCtx<Modules>
  & {
    target: TNginxValue<'@name', `@${string}`>
    location?: null | undefined
  }
>

// prettier-ignore
export type THttpServerLocationCtx<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpJs'>> = THttpServerLocationUriCtx<Modules> | THttpServerLocationNamedCtx<Modules>

const httpServerLocationCtx: CtxSpec<THttpServerLocationCtx<TNginxModulesAll>> = {
  ...ctxRequired,
  ...ctxWithErrorLog,
  ...ctxHttpAndServerAndLocationShared,

  ...httpServerLocationCtxAccess,
  ...httpServerLocationCtxAcme,
  ...httpServerLocationCtxJs,

  limit_except: (name, ctx, depth) => {
    const ctxHeader = `${name} ${ctx.method}`
    return context(ctxHeader, ctx, httpServerLocationLimitExceptCtx, depth + 2)
  },

  // ucode error: 'Syntax error: Can't access lexical declaration 'httpServerLocationCtx' before initialization'
  location: () => '',
  // mapJoinNonEmpty(toArray(ctx), (ctx) => context(`${name} ${ctx.target}`, ctx, httpServerLocationCtx, depth + 1), '\n'),
}

httpServerLocationCtx.location = (name, ctx, depth) =>
  mapJoinNonEmpty(toArray(ctx), (ctx) => context(`${name} ${ctx.target}`, ctx, httpServerLocationCtx, depth + 1), '\n')

/// `server` ctx

// prettier-ignore
export type THttpServerCtxLocation<Modules extends Pick<TNginxModules, 'debug' | 'httpAcme' | 'httpJs'>> = {
  location?: NginxMultiline<THttpServerLocationCtx<Modules>>
}

export const httpServerCtxLocation: CtxSpec<THttpServerCtxLocation<TNginxModulesAll>> = {
  location: (name, ctx, depth) =>
    mapJoinNonEmpty(toArray(ctx), (ctx) => context(`${name} ${ctx.target}`, ctx, httpServerLocationCtx, depth + 1), '\n'),
}
