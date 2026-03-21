/** @link https://nginx.org/ru/docs/stream/ngx_stream_log_module.html */

import type { Prettify } from 'ucode-tsutils'
import { entries, flow, guardNever, isBoolean, isNullable, omit, toArray, toString, joinNonEmpty } from 'loudash'
import type {
  NginxMultiline,
  TNginxSize,
  TNginxTime,
  TNginxValue,
  TNginxComplexValue,
  TNginxVarExample,
  TNginxVarUsageExample,
  TNginxValueBoolean,
  TNginxModules,
  TNginxModulesAll,
} from '../../types.d.ts'
import { prepareLogTargetSysLog, type TLogSyslog } from '../shared.uc.ts'
import { type CtxSpec, boolVal, isDirectiveRenderableValue, directive } from '../../render.uc.ts'

export type TStreamCtxLogVars = never

/// `stream` and `server` shared ctx

// prettier-ignore
export type TStreamAndServerSharedCtxLog<Modules extends Pick<TNginxModules, 'zlib'>> = {
  /** @default 'off' */
  access_log?: NginxMultiline<
    | TNginxValueBoolean<false>
    | TNginxValue<`/path/to/log.gz basic gzip flush=5m if=${TNginxVarExample}`>
    | {
      format: TLogFormatName
      /** @default '64k' */
      buffer?: TNginxValue<'64k', TNginxSize>
      flush?: TNginxTime
      /** `if` parameter enables conditional logging. A session will not be logged if the condition evaluates to `0`or an empty string. */
      if?: TNginxComplexValue<TNginxVarUsageExample>
    }
    & (
      Modules['zlib'] extends true ? {
        /** @default 1 (if `true`) */
        gzip?: boolean | CompressionLevel
        target: TNginxValue<'/path/to/log.log' | '/path/to/log.gz'> | TLogSyslog
      } : {
        target: TNginxValue<'/path/to/log.log'> | TLogSyslog
      }
    )
  >
  /** @default 'off' */
  open_log_file_cache?:
    | TNginxValueBoolean<false>
    | TNginxValue<'max=1000 inactive=20s valid=1m min_uses=2'>
    | {
      max: number
      /** @default '10s' */
      inactive?: TNginxValue<'10s', TNginxTime>
      /** @default 1 */
      min_uses?: TNginxValue<1, number>
      /** @default '60s' */
      valid?: TNginxValue<'60s', TNginxTime>
    }
}

type TLogFormatName = TNginxValue<'basic' | 'proxy'>

export type CompressionLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

const ctxShared: CtxSpec<TStreamAndServerSharedCtxLog<TNginxModulesAll>> = {
  access_log: (name, value) =>
    directive(
      name,
      map(toArray(value), (access_log) => {
        if (isDirectiveRenderableValue(access_log)) return access_log

        const { target, format } = access_log

        return flow(
          () => omit(access_log, ['target', 'format']),
          (_) =>
            map(entries(_), ([key, val]) => {
              if (isNullable(val)) return val

              switch (key) {
                case 'buffer':
                case 'flush':
                case 'if':
                  // prettier-ignore
                  return isDirectiveRenderableValue(val)
                    ? boolVal(!!val, `${key}=${val}`)
                    : guardNever(val)
                case 'gzip':
                  // prettier-ignore
                  return isBoolean(val)
                    ? key
                    : isDirectiveRenderableValue(val)
                      ? boolVal(!!val, `${key}=${val}`)
                      : guardNever(val)
                default:
                  return guardNever(key)
              }
            }),
          // prettier-ignore
          (opts) => joinNonEmpty(
            [
              isDirectiveRenderableValue(target) ? target : prepareLogTargetSysLog(target),
              format,
              ...opts
            ],
            ' '
          ),
        )()
      }),
    ),

  open_log_file_cache: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { max } = value

      return flow(
        () => omit(value, ['max']),
        (_) =>
          map(entries(_), ([key, val]) => {
            if (isNullable(val)) return val

            switch (key) {
              case 'inactive':
              case 'min_uses':
              case 'valid':
                // prettier-ignore
                return isDirectiveRenderableValue(val)
                  ? boolVal(!!val, `${key}=${val}`)
                  : guardNever(val)
              default:
                return guardNever(key)
            }
          }),
        (opts) => joinNonEmpty([isDirectiveRenderableValue(max) ? `${max}` : guardNever(max), ...opts], ' '),
      )()
    }),
}

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxLog<Modules extends Pick<TNginxModules, 'zlib'>> = Prettify<
  & TStreamAndServerSharedCtxLog<Modules>
  & {}
>

export const streamServerCtxLog: CtxSpec<TStreamServerCtxLog<TNginxModulesAll>> = {
  ...ctxShared,
}

/// `stream` ctx

// prettier-ignore
export type TStreamCtxLog<Modules extends Pick<TNginxModules, 'zlib'>> = Prettify<
  & TStreamAndServerSharedCtxLog<Modules>
  & {
    log_format?: NginxMultiline<
      | TNginxComplexValue<
          | `basic '$remote_addr [$time_local] '
                   '$protocol $status $bytes_sent $bytes_received '
                   '$session_time'`
          | `proxy '$remote_addr [$time_local] '
                   '$protocol $status $bytes_sent $bytes_received '
                   '$session_time "$upstream_addr" '
                   '"$upstream_bytes_sent" "$upstream_bytes_received" "$upstream_connect_time"'`
        >
      | {
        name: TLogFormatName
        /** @default true */
        escape?:
          | boolean
          | 'default' | true
          | 'none' | false
          | 'json'
        // prettier-ignore
        format: TNginxComplexValue<
          | `$remote_addr [$time_local] $protocol $status $bytes_sent $bytes_received $session_time`
          | `'$remote_addr [$time_local] $protocol $status $bytes_sent $bytes_received $session_time "$upstream_addr" "$upstream_bytes_sent" "$upstream_bytes_received" "$upstream_connect_time"'`
        >
      }
    >
  }
>

export const streamCtxLog: CtxSpec<TStreamCtxLog<TNginxModulesAll>> = {
  ...ctxShared,

  log_format: (name, value) =>
    directive(
      name,
      map(toArray(value), (log_format) => {
        if (isDirectiveRenderableValue(log_format)) return log_format

        const { name, escape: escapeRaw, format: formatRaw, ...rest } = log_format
        guardNever(rest)

        const escape = (() => {
          if (isNullable(escapeRaw)) return null

          let retVal = ''
          switch (escapeRaw) {
            case true:
            case false:
              retVal = boolVal(escapeRaw, 'default', 'none')
              break
            case 'default':
            case 'none':
            case 'json':
              retVal = escapeRaw
              break
            default:
              retVal = guardNever(escapeRaw)
          }

          return `escape=${retVal}`
        })()

        const format = isDirectiveRenderableValue(formatRaw) ? `'${trim(toString(formatRaw), `'"`)}'` : guardNever(formatRaw)

        return joinNonEmpty([name, escape, format], ' ')
      }),
    ),
}
