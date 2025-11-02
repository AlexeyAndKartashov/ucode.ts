import type { UbusMethod } from 'ubus'

/**
 * https://github.com/openwrt/packages/blob/openwrt-24.10/utils/rpcd-mod-wireguard/src/api.c#L234
 */

declare global {
  interface IUbusMethods {
    wireguard: {
      status: UbusMethod<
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

      genkey: UbusMethod<
        null,
        {
          /** base64 */
          private: string
          /** base64 */
          public: string
        }
      >

      genpsk: UbusMethod<
        null,
        {
          /** base64 */
          preshared: string
        }
      >

      pubkey: UbusMethod<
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
}
