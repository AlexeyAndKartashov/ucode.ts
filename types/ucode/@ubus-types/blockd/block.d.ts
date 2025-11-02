import type { UbusMethod, UbusNotification } from 'ubus'
import type { Prettify } from 'ucode-tsutils'

declare global {
  interface IUbusMethods {
    /**
     * @see https://git.openwrt.org/?p=project/fstools.git;a=blob;f=blockd.c;h=9572fd0087d5c98d385e2fac492c7a6876970710;hb=HEAD#l515
     */
    block: {
      hotplug: UbusMethod<
        {
          device: string
          target?: string
        } & (
          | { remove?: 1 }
          | {
              autofs?: 1
              anon?: 1
            }
        ) & {
            uuid?: string
            label?: string
            options?: string
            enabled?: 0
          }
      >

      mount: UbusMethod<{ device: string }>

      umount: UbusMethod<{ device: string }>

      info:
        | UbusMethod<{ device: string }, IDeviceDump>
        | UbusMethod<
            null,
            {
              devices: [IDeviceDump]
            }
          >
    }
  }

  interface IUbusNotifications {
    /**
     * @see https://git.openwrt.org/?p=project/fstools.git;a=blob;f=blockd.c;h=9572fd0087d5c98d385e2fac492c7a6876970710;hb=HEAD#l542
     */
    block: {
      [k in `mount.${'add' | 'ready' | 'remove'}`]: UbusNotification<{
        device?: string
        target?: string
      }>
    }
  }
}

type IDeviceDump = Prettify<
  {
    mount?: string
    device: string
  } & (
    | { remove: 1 }
    | ({
        uuid?: string
        label?: string
        type?: string
        version?: string
      } & (
        | { anon: 1 }
        | {
            target?: string
            options?: string
            autofs?: number
          }
      ))
  )
>
