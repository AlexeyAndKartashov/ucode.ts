/** @link */

import type { Prettify } from 'ucode-tsutils'
import type { CtxSpec } from '../../render.uc.ts'

export type THttpCtxProxyVars = never

/// `http` and `server` shared ctx

// prettier-ignore
export type THttpAndServerSharedCtxProxy = Prettify<
  & {

  }
>

const ctxShared: CtxSpec<THttpAndServerSharedCtxProxy> = {}

/// `server` ctx

// prettier-ignore
export type THttpServerCtxProxy = Prettify<
  & THttpAndServerSharedCtxProxy
  & {

  }
>

export const HttpServerCtxProxy: CtxSpec<THttpServerCtxProxy> = {
  ...ctxShared,
}

/// `Http` ctx

// prettier-ignore
export type THttpCtxProxy = Prettify<
  & THttpAndServerSharedCtxProxy
  & {

  }
>

export const HttpCtxProxy: CtxSpec<THttpCtxProxy> = {
  ...ctxShared,
}
