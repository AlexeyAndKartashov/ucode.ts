import type { UbusMethod } from 'ubus'

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=libs/rpcd-mod-rrdns/src/rrdns.c;h=691db9c8fad446c5eb871ff63c1c6465fd1cd516;hb=HEAD#l377
 */

declare global {
  interface IUbusMethods {
    'network.rrdns': {
      lookup: UbusMethod<
        {
          addrs: string[]
          /** `0` < `limit` <= `5000` */
          timeout?: number
          server?: string
          /** uint16 */
          port?: number
          /** `0` < `limit` <= `1000` */
          limit?: number
        },
        {
          [addr: string]: string
        }
      >
    }
  }
}
