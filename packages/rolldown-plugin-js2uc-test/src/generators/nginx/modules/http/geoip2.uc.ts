/** @link https://github.com/leev/ngx_http_geoip2_module */

import type { JoinArray, LiteralUnion, ObjectPaths, ReplaceWideNumber } from 'ucode-tsutils'
import { guardNever, isNonNullable, isString, joinNonEmpty, joinWithEmpty, mapJoinNonEmpty, toArray } from 'loudash'
import type { CidrLike } from 'ip-utils'
import type { Response } from '@wizard-types/geoip2.d.ts'
import type { NginxMultiline, TNginxTime, TNginxValue, TNginxValueBoolean, TNginxVar } from '../../types.d.ts'
import { context, type CtxSpec, directive, isDirectiveRenderableValue } from '../../render.uc.ts'

export type THttpCtxGeoip2Vars = never

/// `geoip2` ctx

// prettier-ignore
export type THttpGeoip2Ctx = {
  file: TNginxValue<'/pth/to/maxmind-{country,city,asn}.mmdb'>
  auto_reload?: TNginxValue<'5m', TNginxTime>
  data: NginxMultiline<
    | TNginxValue<'$geoip2_metadata_country_build metadata build_epoch' | '$geoip2_data_country_code default=US source=$variable_with_ip country iso_code' | '$geoip2_data_country_name country names en'>
    | {
      targetVar: TNginxVar
      /** @default '$remote_addr' */
      sourceVar?: TNginxVar<'remote_addr'>
      default?: TNginxValue
      path: TGeoip2MmdbPaths
    }
  >
  geoip2_proxy?: TNginxValue<IpLike | CidrLike>
  /** @default 'off' */
  geoip2_proxy_recursive?: TNginxValueBoolean
}

export type TGeoip2MmdbPaths = TGeoip2MmdbPathsArr | LiteralUnion<ReplaceWideNumber<TGeoip2MmdbPathsStr, 0>, TGeoip2MmdbPathsStr>
type TGeoip2MmdbPathsArr = ObjectPaths<THttpGeoIp2MetadataResponse | Response>
type TGeoip2MmdbPathsStr = JoinArray<TGeoip2MmdbPathsArr, ' '>

/** https://github.com/leev/ngx_http_geoip2_module/blob/445df24ef3781e488cee3dfe8a1e111997fc1dfe/ngx_stream_geoip2_module.c#L276 */
export type THttpGeoIp2MetadataResponse = {
  metadata: {
    build_epoch: number
    last_check?: number
    last_change?: number
  }
}

export const httpGeoip2Ctx: CtxSpec<THttpGeoip2Ctx> = {
  data: (_, data) =>
    mapJoinNonEmpty(
      toArray(data),
      (line) => {
        if (isDirectiveRenderableValue(line)) return directive('', line)

        const { targetVar, sourceVar, default: defaultVal, path, ...rest } = line

        guardNever(rest)

        return joinNonEmpty(
          [
            targetVar,
            isNonNullable(sourceVar) ? `source=${sourceVar}` : sourceVar,
            isNonNullable(defaultVal) ? `"default=${defaultVal}"` : defaultVal,
            isString(path) ? path : join(' ', path),
          ],
          ' ',
        )
      },
      '\n',
    ),
}

/// `stream` ctx

// prettier-ignore
export type THttpCtxGeoip2 = {
  geoip2?: NginxMultiline<THttpGeoip2Ctx>
}

export const httpCtxGeoip2: CtxSpec<THttpCtxGeoip2> = {
  geoip2: (name, ctx, depth) =>
    mapJoinNonEmpty(
      toArray(ctx),
      (ctx) => {
        const { file, auto_reload, ...ctxRest } = ctx
        const ctxHeader = joinWithEmpty([name, file], ' ')

        return context(ctxHeader, { auto_reload, ...ctxRest }, httpGeoip2Ctx, depth + 1)
      },
      '\n',
    ),
}
