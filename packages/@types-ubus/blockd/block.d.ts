import type { Prettify } from '@aak-core/types'
import type { DeclareHandler } from '@types-ubus/ubus/types'

export interface IUbusMethodsBlock {
  /**
   * @see https://git.openwrt.org/?p=project/fstools.git;a=blob;f=blockd.c;h=9572fd0087d5c98d385e2fac492c7a6876970710;hb=HEAD#l515
   */
  block: {
    hotplug: DeclareHandler<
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
        },
      null
    >

    mount: DeclareHandler<{ device: string }, null>

    umount: DeclareHandler<{ device: string }, null>

    info: // | DeclareHandler<{ test?: number }, { result: 123 }> // todo tmp
      // | DeclareHandler<{ test?: string | null }, { result?: '123' }> // todo tmp
      | DeclareHandler<{ device: string }, IDeviceDump>
      | DeclareHandler<
          null,
          {
            devices: IDeviceDump[]
          }
        >
  }
}

export interface IUbusNotificationsBlock {
  /**
   * @see https://git.openwrt.org/?p=project/fstools.git;a=blob;f=blockd.c;h=9572fd0087d5c98d385e2fac492c7a6876970710;hb=HEAD#l542
   */
  block: {
    [k in `mount.${'add' | 'ready' | 'remove'}`]: DeclareHandler<
      {
        device?: string
        target?: string
      },
      null
    >
  }
}

export type IDeviceDump = Prettify<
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
