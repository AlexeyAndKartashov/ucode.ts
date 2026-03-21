/** @link https://nginx.org/ru/docs/stream/ngx_stream_pass_module.html */

import type { CtxSpec } from '../../render.uc.ts'
import type { TNginxComplexValue, TNginxValueUnixSocketExample, TNginxVarUsageExample } from '../../types.d.ts'

export type TStreamCtxPassVars = never

/// `stream` and `server` shared ctx

export type TStreamAndServerSharedCtxPass = {
  pass?: TStreamPassAddr
}

export type TStreamPassAddr = TNginxComplexValue<TNginxVarUsageExample<'upstream'> | TNginxValueUnixSocketExample>

const ctxShared: CtxSpec<TStreamAndServerSharedCtxPass> = {}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxPass =
  & TStreamAndServerSharedCtxPass
  & {}

export const streamServerCtxPass: CtxSpec<TStreamServerCtxPass> = ctxShared

/// `stream` ctx

// prettier-ignore
export type TStreamCtxPass =
  & TStreamAndServerSharedCtxPass
  & {}

export const streamCtxPass: CtxSpec<TStreamCtxPass> = ctxShared
