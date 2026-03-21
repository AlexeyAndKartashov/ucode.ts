/** @link https://nginx.org/ru/docs/ngx_core_module.html */

import type { MaybeArray, Prettify, RequiredAtLeastOneProperty } from 'ucode-tsutils'
import { guardNever, isNonNullable, toArray, joinNonEmpty } from 'loudash'
import type { NginxMultiline, TNginxSize, TNginxTime, TNginxValue, TNginxValueBoolean, TNginxModules, TNginxModulesAll } from './types.d.ts'
import { mainCtxEvents, type TMainCtxEvents } from './main.events.uc.ts'
import { ctxRequired, ctxWithErrorLog, type TCtxRequired, type TCtxWithErrorLog } from './modules/shared.uc.ts'
import { mainCtxStream, type TMainCtxStream } from './modules/stream.uc.ts'
import { mainCtxHttp, type TMainCtxHttp } from './modules/http.uc.ts'
import { mainCtxMail, type TMainCtxMail } from './modules/mail.uc.ts'
import { type CtxSpec, boolVal, isDirectiveRenderableValue, directive } from './render.uc.ts'

export type * from './types.d.ts'
export type * from './main.events.uc.ts'
export type * from './modules/shared.uc.ts'
export type * from './modules/http.uc.ts'
export type * from './modules/mail.uc.ts'
export type * from './modules/stream.uc.ts'

/**
 * @version nginx-1.29.4
 */
// prettier-ignore
export type TMainCtx<
  Modules extends TNginxModules
> = Prettify<
  & TCtxRequired
  & TCtxWithErrorLog<Modules>
  & TMainCtxEvents<Modules>

  & {
    /** @default 'on' */
    daemon?: TNginxValueBoolean
    debug_points?: 'abort' | 'stop'
    /** @default 'TZ' */
    env?: NginxMultiline<
      | TNginxValue<'TZ' | 'Env=value'>
      | {
        /** @default 'TZ' */
        name: TNginxValue<'TZ' | 'Env'>
        value?: TNginxValue<'value'>
      }
    >
    load_module?: NginxMultiline<TNginxValue<'modules/ngx_mail_module.so'>>
    /** @default 'logs/nginx.lock' */
    lock_file?: TNginxValue<'logs/nginx.lock'>
    /** @default 'on' */
    master_process?: TNginxValueBoolean
  }
  & (Modules['pcreJit'] extends true ? {
    /** @default 'off' */
    pcre_jit?: TNginxValueBoolean
  } : {})
  & {
    /** @default 'logs/nginx.pid' */
    pid?: TNginxValue<'logs/nginx.pid'>
    ssl_engine?: TNginxValue<'device'>
    /** @default 'on' */
    ssl_object_cache_inheritable?: TNginxValueBoolean

    /** @default 'default threads=32 max_queue=65536' */
    thread_pool?:
      | TNginxValue<'default threads=32 max_queue=65536'>
      | {
          /** @default 'default' */
          name: TNginxValue<'default'>
          /** @default 32 */
          threads: TNginxValue<23, number>
          /** @default 65536 */
          max_queue?: TNginxValue<65536, number>
        }
    timer_resolution?: TNginxTime
    /** @default 'nobody nobody' */
    user?:
      | TNginxValue<'nobody' | 'nobody nobody'>
      | {
          /** @default 'nobody' */
          name: TNginxValue<'nobody'>
          /** @default 'nobody' */
          group?: TNginxValue<'nobody'>
        }

    worker_cpu_affinity?:
      | TNginxValue<'0001 0010 0100 1000' | '0101 1010' | 'auto' | 'auto 01010101'>
      | RequiredAtLeastOneProperty<{
          auto?: boolean
          cpuMask?: MaybeArray<TNginxValue<'0001 0010 0100 1000'>>
        }>
    /** @default 0 */
    worker_priority?: TNginxValue<-20 | 20, number>
    /** @default 1 */
    worker_processes?: 'auto' | TNginxValue<1, number>
    worker_rlimit_core?: TNginxSize
    worker_rlimit_nofile?: number
    worker_shutdown_timeout?: TNginxTime<{ ms: false }>
    working_directory?: TNginxValue<'/path/to/directory'>
  }

  & TMainCtxHttp<Modules>
  & (
    Modules['stream'] extends true
      ? TMainCtxStream<Modules>
      : {}
  )
  & (
    Modules['mail'] extends true
      ? TMainCtxMail<Modules>
      : {}
  )
>

/// `main` ctx

export const mainCtx: CtxSpec<TMainCtx<TNginxModulesAll>> = {
  ...ctxRequired,
  ...ctxWithErrorLog,

  ...mainCtxEvents,
  ...mainCtxHttp,
  ...mainCtxStream,
  ...mainCtxMail,

  env: (name, val) =>
    directive(
      name,
      map(toArray(val), (env) => {
        if (isDirectiveRenderableValue(env)) return env

        const { name, value, ...rest } = env
        guardNever(rest)
        return joinNonEmpty([name, value], '=')
      }),
    ),

  user: (name, user) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(user)) return user

      const { name, group, ...rest } = user
      guardNever(rest)
      return joinNonEmpty([name, group], ' ')
    }),

  thread_pool: (name, tpool) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(tpool)) return tpool

      const { name, threads, max_queue, ...rest } = tpool
      guardNever(rest)

      // prettier-ignore
      const maxQueue = isDirectiveRenderableValue(max_queue)
        ? boolVal(!!max_queue, `max_queue=${max_queue}`)
        : isNonNullable(max_queue) ? guardNever(max_queue) : null

      // prettier-ignore
      return joinNonEmpty(
          [
            name,
            isDirectiveRenderableValue(threads) ? `threads=${threads}` : guardNever(threads),
            maxQueue
          ],
          ' '
        )
    }),

  worker_cpu_affinity: (name, cpuaf) =>
    directive(name, () => {
      if (isDirectiveRenderableValue(cpuaf)) return cpuaf

      const { auto, cpuMask, ...rest } = cpuaf
      guardNever(rest)

      // prettier-ignore
      const autoStr = isDirectiveRenderableValue(auto)
          ? boolVal(auto, 'auto')
          : isNonNullable(auto) ? guardNever(auto) : auto

      return joinNonEmpty([autoStr, joinNonEmpty(toArray(cpuMask), ' ')], ' ')
    }),
}
