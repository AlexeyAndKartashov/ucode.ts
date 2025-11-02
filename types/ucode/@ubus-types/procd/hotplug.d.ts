import type { UbusMethod, UbusNotification, TUnknownArgs, TUnknownRes } from 'ubus'

export type THotplugObjectNames = `hotplug.${THotplugSubsystemNames}`

declare global {
  interface IUbusMethods {
    /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=hotplug-dispatch.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l332 */
    [k: THotplugObjectNames]: {
      call: UbusMethod<
        {
          /**
           * `ENV_NAME=value`[]
           *
           * https://git.openwrt.org/?p=project/procd.git;a=blob;f=hotplug-dispatch.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l222
           */
          env: string[]
        },
        TUnknownRes
      >
    }
  }

  interface IUbusNotifications {
    /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=hotplug-dispatch.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l470 */
    [k: THotplugObjectNames]: {
      event: UbusNotification<TUnknownArgs>
    }
  }
}
