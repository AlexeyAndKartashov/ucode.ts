/** @link https://nginx.org/ru/docs/stream/ngx_stream_map_module.html */

import type { Prettify } from 'ucode-tsutils'
import { joinNonEmpty, mapJoinNonEmpty, toArray } from 'loudash'
import type { NginxMultiline, TNginxComplexValue, TNginxSize, TNginxValue, TNginxVar, TNginxVarUsageExample } from '../../types.d.ts'
import { ctxRequired, type TCtxRequired } from '../shared.uc.ts'
import { context, type CtxSpec, directive, directiveStmt, isDirectiveRenderableValue } from '../../render.uc.ts'

export type TStreamMapCtxVars = never

/// `map` ctx

// prettier-ignore
export type TStreamMapCtx = Prettify<
  & TCtxRequired
  & {
      sourceValue: TNginxComplexValue<TNginxVarUsageExample<'remote_addr'>>
      targetVar: TNginxVar<'limit'>
      /** @default '' */
      default?: TNginxComplexValue<TStreamMapTargetValueDefaultExample | TNginxVarUsageExample>
      volatile?: boolean
      hostnames?: boolean
      values: NginxMultiline<
        | `${TStreamMapSourceVarValueExample} ${TStreamMapTargetVarValueExample}`
        | [sourceValue: TStreamMapSourceVarValue, targetValue: TStreamMapTargetVarValue]
      >
    }
>

export type TStreamMapSourceVarValue = TNginxValue<TStreamMapSourceVarValueExample>
type TStreamMapSourceVarValueExample = 'default' | TStreamMapSourceValueRegExpExample | TStreamMapSourceValueHostnamesExample
type TStreamMapSourceValueRegExpExample =
  | '~regexp-case-sensitive'
  | '~*regexp-case-insensitive'
  | '~^(.+)\.example\.com$'
  | '~^(?<named_group>.+)\.example\.com$'
type TStreamMapSourceValueHostnamesExample = `${'`{ hostnames: true }`:'} ${'*.example.com' | 'example.*' | '.example.com'}`

export type TStreamMapTargetVarValue = TNginxComplexValue<TStreamMapTargetVarValueExample>
type TStreamMapTargetVarValueExample = TStreamMapTargetValueDefaultExample | TNginxVarUsageExample<'1' | 'named_group'>
type TStreamMapTargetValueDefaultExample = '""'

export const streamMapCtx: CtxSpec<TStreamMapCtx> = {
  ...ctxRequired,

  hostnames: (name, value) => directiveStmt(name, value),
  volatile: (name, value) => directiveStmt(name, value),
  values: (_, values) =>
    mapJoinNonEmpty(
      toArray(values),
      (line) => {
        if (isDirectiveRenderableValue(line)) return directive('', line)

        const [sourceValue, targetValue] = line

        return directive(sourceValue, targetValue)
      },
      '\n',
    ),
}

/// `stream` ctx

export type TStreamCtxMap = {
  map?: NginxMultiline<TStreamMapCtx>
  /** @default 32|64|128 */
  map_hash_bucket_size?: TNginxValue<32 | 64 | 128, TNginxSize>
  /** @default 2048 */
  map_hash_max_size?: TNginxValue<2048, TNginxSize>
}

export const streamCtxMap: CtxSpec<TStreamCtxMap> = {
  map: (name, ctx, depth) =>
    mapJoinNonEmpty(
      toArray(ctx),
      (ctx) => {
        const { sourceValue, targetVar, hostnames, values, ...ctxRest } = ctx

        const ctxHeader = joinNonEmpty([name, sourceValue, targetVar], ' ')

        return context(ctxHeader, { hostnames, values, ...ctxRest }, streamMapCtx, depth + 1)
      },
      '\n',
    ),
}
