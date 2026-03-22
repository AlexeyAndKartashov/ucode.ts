/** @link https://nginx.org/ru/docs/stream/ngx_stream_geo_module.html */

import type { Prettify } from 'ucode-tsutils'
import { mapJoinNonEmpty, joinNonEmpty, toArray, isArray } from 'loudash'
import type { CidrExample, CidrZeroLike, IpRangeExample } from 'ip-utils'
import type { NginxMultiline, TNginxValue, TNginxVar } from '../../types.d.ts'
import { ctxRequired, type TCtxRequired } from '../shared.uc.ts'
import { context, type CtxSpec, directive, directiveStmt } from '../../render.uc.ts'

export type TStreamGeoCtxVars = never

/// `geo` ctx

// prettier-ignore
export type TStreamGeoCtx = Prettify<
  & TCtxRequired
  & {
      /** @defaut '$remote_addr' */
      sourceVar?: TNginxVar<'arg_remote_addr'>
      targetVar: TNginxVar<'geo'>
      /** @default '' */
      volatile?: boolean
      ranges?: boolean
      delete?: NginxMultiline<TStreamGeoSourceVarValueAddr>
      default?: TNginxValue<TStreamGeoTargetVarValue>
      values: NginxMultiline<
        [sourceVal: TStreamGeoSourceVarValue, targetVal: TStreamGeoTargetVarValue]
      >
    }
>

export type TStreamGeoSourceVarValue = TNginxValue<'default' | CidrZeroLike> | TStreamGeoSourceVarValueAddr
type TStreamGeoSourceVarValueAddr = TStreamGeoSourceVarValueRange | TStreamGeoSourceVarValueCidr
type TStreamGeoSourceVarValueRange = TNginxValue<`${'`{ ranges: true }`:'} ${IpRangeExample}`>
type TStreamGeoSourceVarValueCidr = TNginxValue<`${'`{ ranges: false }`:'} ${IpExample | CidrExample}`>

export type TStreamGeoTargetVarValue = TNginxValue<TStreamGeoTargetValueDefaultExample>
type TStreamGeoTargetValueDefaultExample = '""'

const streamGeoCtx: CtxSpec<TStreamGeoCtx> = {
  ...ctxRequired,

  ranges: (name, value) => directiveStmt(name, value),
  volatile: (name, value) => directiveStmt(name, value),
  // delete: (name, value) =>
  //   directive(
  //     name,
  //     map(toArray(value), (val) => prepareSourceVarValue(val)),
  //   ),
  values: (_, values) =>
    mapJoinNonEmpty(
      toArray(values),
      (arg) => {
        const [sourceVal, targetVal] = isArray(arg) ? arg : []
        directive(sourceVal, targetVal)
      },
      '\n',
    ),
}

/// `stream` ctx

export type TStreamCtxGeo = {
  geo?: NginxMultiline<TStreamGeoCtx>
}

export const streamCtxGeo: CtxSpec<TStreamCtxGeo> = {
  geo: (name, ctx, depth) =>
    mapJoinNonEmpty(
      toArray(ctx),
      (ctx) => {
        const { sourceVar, targetVar, ranges, ...ctxRest } = ctx

        const ctxHeader = joinNonEmpty([name, sourceVar, targetVar], ' ')

        return context(
          ctxHeader,
          // move `ranges` to top because it should be first in real config
          { ranges, ...ctxRest },
          streamGeoCtx,
          depth + 1,
        )
      },
      '\n',
    ),
}
