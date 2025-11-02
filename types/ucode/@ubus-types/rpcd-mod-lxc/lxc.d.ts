/**
 * https://github.com/openwrt/packages/blob/openwrt-24.10/utils/rpcd-mod-lxc/files/lxc.c#L541
 */

import type { UbusMethod } from 'ubus'

declare global {
  interface IUbusMethods {
    lxc: {
      start: UbusMethod<TUbusLxcBaseArgs>

      reboot: UbusMethod<TUbusLxcBaseArgs>

      shutdown: UbusMethod<
        TUbusLxcBaseArgs & {
          timeout?: number
        }
      >

      stop: UbusMethod<TUbusLxcBaseArgs>

      freeze: UbusMethod<TUbusLxcBaseArgs>

      unfreeze: UbusMethod<TUbusLxcBaseArgs>

      info: UbusMethod<
        TUbusLxcBaseArgs,
        {
          name: string
          state: string
          pid?: number
          ips: string[] | Array<{ ip: string }> // todo: only one of union, check in runtime
        }
      >

      rename: UbusMethod<TUbusLxcBaseArgs & { newname: string }>

      create: UbusMethod<TUbusLxcBaseArgs & { template?: string; flags?: number; args?: string[] }>

      destroy: UbusMethod<TUbusLxcBaseArgs>

      list: UbusMethod<null, { [name: string]: string }>
    }
  }
}

type TUbusLxcBaseArgs = {
  name: string
  config?: string
}
