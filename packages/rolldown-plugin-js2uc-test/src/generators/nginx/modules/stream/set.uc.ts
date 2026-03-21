/** @link https://nginx.org/ru/docs/stream/ngx_stream_set_module.html */

import { toArray, joinNonEmpty } from 'loudash'
import type { NginxMultiline, TNginxValue, TNginxComplexValue, TNginxVar, TNginxVarUsageExample } from '../../types.d.ts'
import { type CtxSpec, isDirectiveRenderableValue, directive } from '../../render.uc.ts'

export type TStreamCtxSetVars = never

/// `server` ctx

export type TStreamServerCtxSet = {
  set?: NginxMultiline<TStreamSet>
}

// prettier-ignore
export type TStreamSet =
  | TNginxValue<'$true 1'>
  | [TNginxVar, TNginxComplexValue<'value' | 1 | TNginxVarUsageExample>]

export const streamServerCtxSet: CtxSpec<TStreamServerCtxSet> = {
  set: (name, value) =>
    directive(
      name,
      map(toArray(value), (set) => (isDirectiveRenderableValue(set) ? set : joinNonEmpty(set, ' '))),
    ),
}
