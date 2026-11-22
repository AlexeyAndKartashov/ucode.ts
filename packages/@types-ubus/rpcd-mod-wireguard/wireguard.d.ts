/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { DeclareHandler } from '@types-ubus/ubus/types'

/**
 * https://github.com/openwrt/packages/blob/openwrt-24.10/utils/rpcd-mod-wireguard/src/api.c#L234
 */

export interface IUbusMethodsWireguard {
  wireguard: {
    status: DeclareHandler<
      null,
      {
        [deviceName: string]: {
          ifindex: number
          public_key?: string
          /** uint16 */
          listen_port?: number
          fwmark?: number
          peers: {
            [public_key_base64: string]: {
              endpoint?: string
              allowed_ips?: string[]
              /** uint64 */
              last_handshake: number
              /** uint64 */
              rx_bytes: number
              /** uint64 */
              tx_bytes: number
              /** uint16 */
              persistent_keepalive_interval?: number
            }
          }
        }
      }
    >

    genkey: DeclareHandler<
      null,
      {
        /** base64 */
        private: string
        /** base64 */
        public: string
      }
    >

    genpsk: DeclareHandler<
      null,
      {
        /** base64 */
        preshared: string
      }
    >

    pubkey: DeclareHandler<
      {
        private: string
      },
      {
        /** base64 */
        public: string
      }
    >
  }
}
