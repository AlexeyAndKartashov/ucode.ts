import type { UbusMethod } from 'ubus'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=rc.c;h=3d192f17a587115b81eeb3b5604d4322cdb5ead7;hb=HEAD
 */

declare global {
  interface IUbusMethods {
    rc: {
      list: UbusMethod<
        {
          name?: string
          skip_running_check?: boolean
        },
        {
          [serviceName: string]: {
            start?: number
            stop?: number
            enabled: boolean
            runnning?: boolean
          }
        }
      >

      init: UbusMethod<{
        name: string
        action: 'disable' | 'enable' | 'stop' | 'start' | 'restart' | 'reload'
      }>
    }
  }
}
