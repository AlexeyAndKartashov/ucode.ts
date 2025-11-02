import type { UbusMethod } from 'ubus'

/**
 * https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l1158
 *
 * todo: what about jail?
 * https://git.openwrt.org/?p=project/procd.git;a=blob;f=jail/jail.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l2568
 */

declare global {
  interface IUbusMethods {
    container: {
      // // from jail
      // start: UbusMethod<null, unknown>
      // state: UbusMethod<null, unknown>
      // kill: UbusMethod<unknown, unknown>

      set: IUbusMethods['service']['set']

      add: IUbusMethods['service']['add']

      list: IUbusMethods['service']['list']

      delete: IUbusMethods['service']['delete']

      /** start or stop container */
      state: IUbusMethods['service']['state']

      get_features: UbusMethod<
        null,
        {
          machine: string
          seccomp: boolean
          cgroup: string[]
          namespaces: Array<'cgroup' | 'ipc' | 'mnt' | 'net' | 'pid' | 'time' | 'user' | 'uts'>
        }
      >

      console_set: TUbusMethodContainerConsole

      console_attach: TUbusMethodContainerConsole
    }
  }
}

type TUbusMethodContainerConsole = UbusMethod<{
  name: string
  instance?: string
}>
