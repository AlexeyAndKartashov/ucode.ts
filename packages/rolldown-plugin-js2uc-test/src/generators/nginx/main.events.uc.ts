/** @link https://nginx.org/ru/docs/ngx_core_module.html */

import type { Prettify } from 'ucode-tsutils'
import type { CidrLike, HostnameLike } from 'ip-utils'
import { ctxRequired, type TCtxRequired } from './modules/shared.uc.ts'
import type { NginxMultiline, TNginxTime, TNginxValue, TNginxValueBoolean, TNginxModules, TNginxModulesAll } from './types.d.ts'
import { context, type CtxSpec } from './render.uc.ts'

/// `events` ctx

// prettier-ignore
export type TEventsCtx<Modules extends Pick<TNginxModules, 'debug' | 'select' | 'poll'>> = Prettify<
  & TCtxRequired

  & {
    /** @default 'off */
    accept_mutex?: TNginxValueBoolean
    /** @default '500ms' */
    accept_mutex_delay?: TNginxValue<'500ms', TNginxTime>
    /** @default 'off' */
    multi_accept?: TNginxValueBoolean
    use?:
      | 'kqueue'
      | 'epoll'
      | '/dev/poll'
      | 'eventport'
      | (Modules['select'] extends true ? 'select' : never)
      | (Modules['poll'] extends true ? 'poll' : never)
    /** @default 32 */
    worker_aio_requests?: TNginxValue<32, number>
    /** @default 512 */
    worker_connections?: TNginxValue<512, number>
  }

  & (Modules['debug'] extends true ? {
    debug_connection?: NginxMultiline<TDebugConnectionAddr>
  } : {})
>

type TDebugConnectionAddr = TNginxValue<HostnameLike | IpLike | CidrLike> | 'unix:'

const eventsCtx: CtxSpec<TEventsCtx<TNginxModulesAll>> = {
  ...ctxRequired,
}

// prettier-ignore
export type TMainCtxEvents<Modules extends TNginxModules> = {
  events?: TEventsCtx<Modules>
}

/// `main` ctx

export const mainCtxEvents: CtxSpec<TMainCtxEvents<TNginxModulesAll>> = {
  events: (name, ctx, depth) => context(name, ctx, eventsCtx, depth + 1),
}
