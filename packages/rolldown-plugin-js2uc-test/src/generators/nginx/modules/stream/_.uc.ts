/** @link */

import type { Prettify } from 'ucode-tsutils'
import type { CtxSpec } from '../../render.uc.ts'

export type TStreamCtxProxyVars = never

/// `stream` and `server` shared ctx

// prettier-ignore
export type TStreamAndServerSharedCtxProxy = Prettify<
  & {

  }
>

const ctxShared: CtxSpec<TStreamAndServerSharedCtxProxy> = {}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxProxy = Prettify<
  & TStreamAndServerSharedCtxProxy
  & {

  }
>

export const streamServerCtxProxy: CtxSpec<TStreamServerCtxProxy> = {
  ...ctxShared,
}

/// `stream` ctx

// prettier-ignore
export type TStreamCtxProxy = Prettify<
  & TStreamAndServerSharedCtxProxy
  & {

  }
>

export const streamCtxProxy: CtxSpec<TStreamCtxProxy> = {
  ...ctxShared,
}
