import type { Prettify } from 'ucode-tsutils'
import { joinNonEmpty, mapJoinNonEmpty, toArray } from 'loudash'
import type { NginxMultiline, TNginxComplexValue, TNginxValue, TNginxVar } from '../../types.d.ts'
import { ctxRequired, type TCtxRequired } from '../shared.uc.ts'
import { context, type CtxSpec, directive } from '../../render.uc.ts'

export type TStreamCtxSplitClientsVars = never

/// `split_clients` ctx

// prettier-ignore
export type TStreamSplitClientsCtx = Prettify<
  & TCtxRequired
  & {
    sourceValue: TNginxComplexValue<'"${remote_addr}AAA"'>
    targetVar: TNginxVar<'upstream'>
    values: NginxMultiline<
      [sourceValue: TNginxValue<'0.5%' | '2.0%' | '*'>, targetValue: TNginxValue<'feature_test1' | 'production'>]
    >
  }
>

export const streamSplitClientsCtx: CtxSpec<TStreamSplitClientsCtx> = {
  ...ctxRequired,

  values: (_, values) => mapJoinNonEmpty(toArray(values), ([sourceValue, targetValue]) => directive(sourceValue, targetValue), '\n'),
}

/// `stream` ctx

// prettier-ignore
export type TStreamCtxSplitClients = {
  split_clients?: NginxMultiline<TStreamSplitClientsCtx>
}

export const streamCtxSplitClients: CtxSpec<TStreamCtxSplitClients> = {
  split_clients: (name, ctx, depth) =>
    mapJoinNonEmpty(
      toArray(ctx),
      (ctx) => {
        const { sourceValue, targetVar, ...ctxRest } = ctx

        const ctxHeader = joinNonEmpty([name, sourceValue, targetVar], ' ')

        return context(ctxHeader, ctxRest, streamSplitClientsCtx, depth + 1)
      },
      '\n',
    ),
}
