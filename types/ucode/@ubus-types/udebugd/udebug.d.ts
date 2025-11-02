import type { TUnknownObject } from 'ucode-tsutils'
import type { UbusMethod, UbusNotification } from 'ubus'

declare global {
  interface IUbusMethods {
    /** https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l214 */
    udebug: {
      list: UbusMethod<
        {
          /**
           * each string in array will be matches by [`fnmatch`](https://man.archlinux.org/man/fnmatch.3.en)
           * with []`flags: 0` ](https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l39)
           */
          proc_name?: string[]
          /**
           * each string in array will be matches by [`fnmatch`](https://man.archlinux.org/man/fnmatch.3.en)
           * with []`flags: 0` ](https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l39)
           */
          ring_name?: string[]
          pid?: number[]
          uid?: number[]
        },
        {
          results: TUdebugRingData[]
        }
      >

      set_config: UbusMethod<{
        override?: boolean
        service: TUdebugConfig
      }>

      get_config: UbusMethod<
        {
          override?: boolean
        },
        {
          service?: TUdebugConfig
        }
      >
    }
  }

  interface IUbusNotifications {
    udebug: {
      /** https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l93 */
      add: UbusNotification<TUdebugRingData>
      /** https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l93 */
      remove: UbusNotification<TUdebugRingData>
      /** https://git.openwrt.org/?p=project/udebug.git;a=blob;f=ubus.c;h=95eb5802853a5a8d5c8691b710efc71ce5c821f2;hb=HEAD#l181 */
      config: UbusNotification<TUdebugConfig>
    }
  }
}

type TUdebugRingData = {
  id: number
  proc_name: string
  ring_name: string
  pid: number
  uid: number
  ring_size: number
  data_size: number
  flags?: unknown
}

type TUdebugConfig = TUnknownObject
