/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * # Uclient
 *
 * Ucode module for uclient-fetch bindings
 *
 * {@link https://github.com/openwrt/openwrt/blob/be1c301cdcbca0c3be05d30fe157a7db8675443b/package/libs/uclient/Makefile#L61-L64 package}
 *
 * {@link https://git.openwrt.org/?p=project/uclient.git;a=blob;f=ucode.c;h=fa60806afd7d805e06c271eeeda0fab02bfc66d4;hb=HEAD source}
 *
 * {@link https://git.openwrt.org/?p=project/uclient.git;a=blob;f=uclient-test.uc;h=7333aa4ef2370fa199a3d67f959f16f78a212b1c;hb=HEAD example}
 *
 * {@link https://github.com/efahl/owut/blob/93f2b06b8882e7543d836bac97976d190ac8b22d/files/owut example}
 *
 */
declare module 'uclient' {
  import type { Maybe, PartialNullable } from '@ucode-ts/types'

  /**
   * `create` and `_new` functions is a typescript's alias for ucode's `new` function.
   *
   * {@link https://git.openwrt.org/?p=project/uclient.git;a=blob;f=uclient-test.uc;h=7333aa4ef2370fa199a3d67f959f16f78a212b1c;hb=HEAD @example: uclient-test.uc}
   *
   * {@link https://github.com/efahl/owut/blob/93f2b06b8882e7543d836bac97976d190ac8b22d/files/owut @example: owut}
   */
  export function create<
    Client extends IUclient,
    Cbs extends {
      data_read: (this: Client, callbacks: Cbs) => void
      get_post_data: (this: Client, callbacks: Cbs, offset: number) => string
      data_eof: (this: Client, callbacks: Cbs) => void
      header_done: (this: Client, callbacks: Cbs) => void
      error: (this: Client, callbacks: Cbs, code: number) => void
    },
  >(url: string, auth_string: Maybe<string>, cb: Cbs): Client
  export function _new<
    Client extends IUclient,
    Cbs extends {
      data_read: (this: Client, callbacks: Cbs) => void
      get_post_data: (this: Client, callbacks: Cbs, offset: number) => string
      data_eof: (this: Client, callbacks: Cbs) => void
      header_done: (this: Client, callbacks: Cbs) => void
      error: (this: Client, callbacks: Cbs, code: number) => void
    },
  >(url: string, auth_string: Maybe<string>, cb: Cbs): Client

  interface IUclient {
    free(): null

    ssl_init(
      args: PartialNullable<{
        cert_file?: string
        key_file?: string
        ca_files?: string[]
        verify: boolean
      }>,
    ): Maybe<true>

    set_url(url: string, auth_string: Maybe<string>): Maybe<true>

    set_proxy_url(url: string, auth_string: Maybe<string>): Maybe<true>

    set_timeout(timeout: number): Maybe<true>

    get_headers(): Record<string, string>

    connect(): Maybe<true>

    disconnect(): Maybe<true>

    request(
      method: 'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE',
      arg: Maybe<
        PartialNullable<{
          headers?: Record<string, string>
          post_data?: string
        }>
      >,
    ): Maybe<true>

    redirect(): Maybe<true>

    status(): {
      eof: boolean
      data_eof: boolean
      status: number
      redirect: boolean
      local_addr: string
      local_port: number
      remote_addr: string
      remote_port: number
    }

    read(length?: Maybe<number>): Maybe<string>
  }
}
