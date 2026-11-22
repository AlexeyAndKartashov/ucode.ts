/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />
/// <reference types="@types-ucode/ucode-mod-ubus" />
/// <reference types="@types-ucode/ucode-mod-uci" />
/// <reference types="@types-ucode/ucode-mod-html" />
/// <reference path="luci.core.d.ts" />
/// <reference path="luci.http.d.ts" />

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/ucode/runtime.uc;h=09e53b885a0f72483b0ceb330069a6022bce2f35;hb=HEAD
 */

declare module 'luci.runtime' {
  import type { TUnknownObject, MaybeArray, Json, Maybe, PartialNullableDeep } from '@ucode-ts/types'
  import type { ISessionAclDump } from '@types-ubus/rpcd/session'
  import type { IUbusConnection } from 'ubus'
  import type { IUciCursor } from 'uci'
  import { striptags, entityencode } from 'html'
  import type { translate, ntranslate } from 'luci.core'
  import type { TLuciHttp } from 'luci.http'

  type TLuaModule = unknown

  type TLuciMenu = Json // todo
  type TLuciAcl = Json // todo

  interface ILuciRuntimeEnv {
    http: TLuciHttp
    ubus: IUbusConnection
    uci: IUciCursor
    ctx: TUnknownObject
    version: {
      luciname: string
      luciversion: string
      distname?: string
      distversion?: string
      disturl?: string
      distrevision?: string
    }
    config: {
      main: Record<string, MaybeArray<string>>
      apply: Record<string, MaybeArray<string>>
    }

    dispatcher: {
      rollback_pending():
        | false
        | {
            remaining: number
            session: string
            token: number
          }
      is_authenticated(): Maybe<{
        sid: string
        data: TUnknownObject
        acls: ISessionAclDump
      }>
      load_luabridge(optional?: Maybe<boolean>): TLuaModule
      lookup(...segments: string[]): Maybe<{
        node: TLuciMenu
        url: string
      }>
      menu_json(acl?: Maybe<TLuciAcl>): TLuciMenu
      build_url(...path: string[]): string
      randomid(num_bytes: number): string
      error404(msg?: Maybe<string>): false
      error500(msg: string, ex: Error): never
      lang: string
    }

    striptags: typeof striptags
    entityencode: typeof entityencode
    _(...args: Parameters<typeof translate>): string
    N_(...args: Parameters<typeof ntranslate>): string
  }

  interface ILuciRuntime {
    env: ILuciRuntimeEnv & {
      media: string
      media_error?: string
      theme: string
      resource: string
      pkgs_update_time: number
      include: ILuciRuntime['render_any']
    }
    // todo
    [k: string]: unknown
    // init_lua
    // is_ucode_template
    // is_lua_template
    // render_ucode
    // render_lua
    // trycompile
    render_any(path: string, scope: TUnknownObject): void
    // render
    // call
  }

  const runtime: (env: PartialNullableDeep<ILuciRuntimeEnv>) => ILuciRuntime

  export default runtime
}
