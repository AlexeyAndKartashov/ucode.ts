import type { FixOptionals, MaybeArray } from 'ucode-tsutils'
import {
  entries,
  flow,
  guardNever,
  isBoolean,
  isNullable,
  isPlainObject,
  isString,
  omit,
  toArray,
  joinNonEmpty,
  mapJoinNonEmpty,
} from 'loudash'
import type { HostnameExample, HostnameLike, HostnamePortLike, IpPortLike, PortExample } from 'ip-utils'
import type {
  NginxMultiline,
  TNginxModules,
  TNginxModulesAll,
  TNginxSize,
  TNginxTime,
  TNginxValue,
  TNginxValueBoolean,
  TNginxValueUnixSocketExample,
} from '../types.d.ts'
import { type CtxSpec, boolVal, isDirectiveRenderableValue, directive } from '../render.uc.ts'

/// Required ctx

export type TCtxRequired = {
  include?: NginxMultiline<TNginxValue<`${string}*${string}` | '/path/to/file.conf'>>
}

export const ctxRequired: CtxSpec<TCtxRequired> = {}

/// `syslog:` value

// prettier-ignore
export type TLogSyslog =
  | TNginxValue<'syslog:' | 'syslog:server=192.168.1.1' | `syslog:server=${TNginxValueUnixSocketExample}` | 'syslog:server=[2001:db8::1]:12345,facility=local7,tag=nginx,severity=info', `syslog:${string}`>
  | {
      server: TNginxValue<TNginxValueUnixSocketExample | HostnameLike | HostnamePortLike | IpLike | IpPortLike>
      /** @default 'local7 */
      facility?: 'kern' | 'user' | 'mail' | 'daemon' | 'auth' | 'intern' | 'lpr' | 'news' | 'uucp' | 'clock' | 'authpriv' | 'ftp' | 'ntp' | 'audit' | 'alert' | 'cron' | `local${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`
      /** @default 'info */
      severity?: TErrorLogLevel
      /** @default 'nginx */
      tag?: TNginxValue
      nohostname?: boolean
    }

export function prepareLogTargetSysLog(target: FixOptionals<TLogSyslog>): TNginxValue {
  if (isDirectiveRenderableValue(target)) return target

  const { server } = target

  return flow(
    () => omit(target, ['server']),
    (_) =>
      map(entries(_), ([opt, val]) => {
        if (isNullable(val)) return null

        switch (opt) {
          case 'facility':
          case 'severity':
          case 'tag':
            return val
          case 'nohostname':
            return boolVal(val, opt)
          default:
            return guardNever(opt)
        }
      }),
    (opts) => joinNonEmpty([server, ...opts], ','),
  )()
}

/// With `error_log` ctx

export type TCtxWithErrorLog<Modules extends Pick<TNginxModules, 'debug'>> = {
  error_log?:
    | TNginxValue<'logs/error.log error' | 'syslog:server=192.168.1.1 warn'>
    | {
        target: TErrorLogTarget
        // prettier-ignore
        level?: Modules['debug'] extends true
          ? 'debug' | TErrorLogLevel
          : TErrorLogLevel
      }
}

export type TErrorLogTarget = TNginxValue<'logs/error.log'> | TNginxValue<'memory:32m', `memory:${TNginxSize}`> | 'stderr' | TLogSyslog

export type TErrorLogLevel = 'info' | 'notice' | 'warn' | 'error' | 'crit' | 'alert' | 'emerg'

export const ctxWithErrorLog: CtxSpec<TCtxWithErrorLog<TNginxModulesAll>> = {
  error_log: (name, value) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(value)) return value

      const { target, level, ...rest } = value
      guardNever(rest)

      // prettier-ignore
      return joinNonEmpty(
        [
          isDirectiveRenderableValue(target) ? target : prepareLogTargetSysLog(target),
          level
        ],
        ' '
      )
    }),
}

/// With `resolver` ctx

export type TCtxWithResolver = {
  resolver?:
    | MaybeArray<TStreamResolverAddr>
    | {
        addr: MaybeArray<TStreamResolverAddr>
        valid?: TNginxTime
        ipv4?: TNginxValueBoolean
        ipv6?: TNginxValueBoolean
        // status_zone?: string
      }
  /** @default '30s' */
  resolver_timeout?: TNginxTime
}

export type TStreamResolverAddr =
  | TNginxValue<`${HostnameExample | Ip4Example | `[${Ip6Example}]`}:${PortExample}`>
  | IpLike
  | IpPortLike
  | HostnameLike
  | HostnamePortLike

export const ctxWithResolver: CtxSpec<TCtxWithResolver> = {
  resolver: (name, val) =>
    directive(
      name,
      // prettier-ignore
      mapJoinNonEmpty(toArray(val), (resolver) => {
        if (isDirectiveRenderableValue(resolver)) return resolver

        const addrRaw = isPlainObject(resolver) ? resolver.addr : resolver
        const addr = joinNonEmpty(toArray(addrRaw), ' ')

        return flow(
          () => isPlainObject(resolver) ? omit(resolver, ['addr']) : {},
          (_) =>
            map(entries(_), ([key, val]) => {
              if (isNullable(val)) return val

              switch (key) {
                case 'valid':
                // case 'status_zone':
                  // prettier-ignore
                  return isDirectiveRenderableValue(val)
                    ? boolVal(!!val, `${key}=${val}`)
                    : guardNever(val)
                case 'ipv4':
                case 'ipv6':
                  // prettier-ignore
                  return isBoolean(val)
                    ? `${key}=${boolVal(val, 'on', 'off')}`
                    : isString(val)
                      ? `${key}=${val}`
                      : guardNever(val)
                default:
                  return guardNever(key)
              }
            }),
          (opts) => joinNonEmpty([addr, ...opts], ' '),
        )()
      }, ' '),
    ),
}
