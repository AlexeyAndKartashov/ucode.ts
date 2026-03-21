/** @link https://nginx.org/ru/docs/http/ngx_http_core_module.html */

import type { Prettify } from 'ucode-tsutils'
import { ctxWithResolver, type TCtxWithResolver } from './shared.uc.ts'
import type { NginxMultiline, TNginxValue } from '../types.d.ts'
import { type CtxSpec, directive } from '../render.uc.ts'
import { isString } from 'loudash'

export type TCtxHttpWithRaw = {
  _raw?: NginxMultiline<TNginxValue>
}

export const ctxHttpWithRaw: CtxSpec<TCtxHttpWithRaw> = {
  _raw: (_, value) => {
    const content = directive('', value)
    return isString(content) ? `${rtrim(content, ';')};` : content
  },
}

/// `http`, `server`, `location` ctx

// prettier-ignore
export type THttpAndServerAndLocationCtxShared = Prettify<
  & TCtxWithResolver
  & TCtxHttpWithRaw
>

export const ctxHttpAndServerAndLocationShared: CtxSpec<THttpAndServerAndLocationCtxShared> = {
  ...ctxWithResolver,
  ...ctxHttpWithRaw,
}

/// `http`, `server` ctx

// prettier-ignore
export type THttpAndServerCtxShared = Prettify<
  & {

  }
>

export const ctxHttpAndServerShared: CtxSpec<THttpAndServerCtxShared> = {}
