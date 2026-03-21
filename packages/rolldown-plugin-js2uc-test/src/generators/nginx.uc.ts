import type { FixOptionals } from 'ucode-tsutils'
import type { TNginxModules, TNginxModulesAll } from './nginx/types.d.ts'
import { mainCtx, type TMainCtx } from './nginx/main.uc.ts'
import { context } from './nginx/render.uc.ts'

// import type {  } from 'ubus'

export type * from './nginx/main.uc.ts'

export function renderNginxConfig<const Modules extends TNginxModules>(
  _modules: Modules,
  ctx: FixOptionals<TMainCtx<NoInfer<Modules>>>,
): string {
  const { http, stream, ...ctxRest } = ctx as TMainCtx<TNginxModulesAll>

  // `http` should be before `stream` for `acme_client`
  return context('', { http, stream, ...ctxRest }, mainCtx)
}
