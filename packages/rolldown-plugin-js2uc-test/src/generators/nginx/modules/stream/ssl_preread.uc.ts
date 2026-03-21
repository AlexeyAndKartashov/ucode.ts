/** @link https://nginx.org/ru/docs/stream/ngx_stream_ssl_preread_module.html */

import type { Prettify } from 'ucode-tsutils'
import type { CtxSpec } from '../../render.uc.ts'
import type { TNginxValueBoolean } from '../../types.d.ts'

export type TStreamCtxSslPrereadVars = 'ssl_preread_protocol' | 'ssl_preread_server_name' | 'ssl_preread_alpn_protocols'

/// `stream` and `server` shared ctx

// prettier-ignore
export type TStreamAndServerSharedCtxSslPreread = {
  /** @default 'off' */
  ssl_preread?: TNginxValueBoolean
}

const ctxShared: CtxSpec<TStreamAndServerSharedCtxSslPreread> = {}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxSslPreread = Prettify<
  & TStreamAndServerSharedCtxSslPreread
  & {}
>

export const streamServerCtxSslPreread: CtxSpec<TStreamServerCtxSslPreread> = ctxShared

/// `stream` ctx

// prettier-ignore
export type TStreamCtxSslPreread = Prettify<
  & TStreamAndServerSharedCtxSslPreread
  & {}
>

export const streamCtxSslPreread: CtxSpec<TStreamCtxSslPreread> = ctxShared
