/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * `ucode-mod-udebug`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/libs/udebug/Makefile#L43
 * https://git.openwrt.org/?p=project/udebug.git;a=blob;f=lib-ucode.c;h=b733580d3f6eef051460b1e7fc8b2b2c02135903;hb=HEAD#l1110
 */

declare module 'udebug' {
  import type { Maybe, MaybeArray, PartialNullableDeep } from '@ucode-ts/types'

  const Format: {
    FORMAT_PACKET: 0
    FORMAT_STRING: 1
    FORMAT_BLOBMSG: 2
  }

  export const FORMAT_PACKET: typeof Format.FORMAT_PACKET
  export const FORMAT_STRING: typeof Format.FORMAT_STRING
  export const FORMAT_BLOBMSG: typeof Format.FORMAT_BLOBMSG

  const Consts: {
    DLT_ETHERNET: 1
    DLT_PPP: 50
    // DLT_RAW_IP: 101
    DLT_IEEE_802_11: 105
    DLT_IEEE_802_11_RADIOTAP: 127
    DLT_NETLINK: 253
  }

  export const DLT_ETHERNET: typeof Consts.DLT_ETHERNET
  export const DLT_PPP: typeof Consts.DLT_PPP
  export const DLT_IEEE_802_11: typeof Consts.DLT_IEEE_802_11
  export const DLT_IEEE_802_11_RADIOTAP: typeof Consts.DLT_IEEE_802_11_RADIOTAP
  export const DLT_NETLINK: typeof Consts.DLT_NETLINK

  export function init(path?: Maybe<string>, flag_auto?: Maybe<boolean>): Maybe<true>

  export function create_ring(
    meta: PartialNullableDeep<{
      name: string
      flags?: string[]
      size: number
      entries: number
      format?: number
    }>,
  ): Maybe<IUdebugWbuf>

  export function get_ring(match: { id: number; proc_name: string; ring_name: string; pid: number }): Maybe<IUdebugRbuf>

  export function trace_ring(instance?: Maybe<string>): Maybe<IUdebugTbuf>

  export function pcap_file(file?: Maybe<string>, args?: Maybe<PartialNullableDeep<IPcapArgs>>): Maybe<IUdebugPcap>

  export function pcap_udp(host: string, port: string | number, args?: Maybe<PartialNullableDeep<IPcapArgs>>): Maybe<IUdebugPcap>

  export function foreach_packet<T extends MaybeArray<IUdebugSnapshot>>(
    arg: MaybeArray<T>,
    cb: (obj: T, data: string, timestamp: string) => void,
  ): null

  interface IPcapArgs {
    hw: string
    os: string
    app: string
  }

  /**
   * todo:
   */

  interface IUdebugWbuf {
    add(): unknown
    flags(): unknown
    close(): unknown
  }

  interface IUdebugRbuf {
    set_poll_cb(): unknown
    fetch(): unknown
    change_flags(): unknown
    get_flags(): unknown
    set_fetch_duration(): unknown
    set_fetch_count(): unknown
    get_info(): unknown
    close(): unknown
  }

  interface IUdebugTbuf {
    set_poll_cb(): unknown
    set_file(): unknown
    fetch(): unknown
    close(): unknown
  }

  interface IUdebugSnapshot {
    get_ring(): unknown
    entries(): unknown
  }

  interface IUdebugPcap {
    close(): null
    write(): unknown
  }
}
