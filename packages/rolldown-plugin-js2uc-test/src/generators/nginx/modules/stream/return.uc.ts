/** @link https://nginx.org/ru/docs/stream/ngx_stream_return_module.html */

import type { CtxSpec } from '../../render.uc.ts'
import type { TNginxComplexValue, TNginxVarUsageExample } from '../../types.d.ts'

export type TStreamCtxReturnVars = never

/// `server` ctx

export type TStreamServerCtxReturn = {
  return?: TStreamReturn
}

export type TStreamReturn = TNginxComplexValue<TNginxVarUsageExample | 200 | 'something'>

export const streamServerCtxReturn: CtxSpec<TStreamServerCtxReturn> = {}
