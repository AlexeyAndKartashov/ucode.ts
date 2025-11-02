import type { UbusMethod } from 'ubus'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=sys.c;h=fd7ad3be9f7dc4b5b966ca0a673cc1a4e82c8202;hb=HEAD
 */

declare global {
  interface IUbusMethods {
    'rpc-sys': {
      packagelist: UbusMethod<
        {
          all?: boolean
        },
        {
          packages: {
            [packageName: TPackageName]: string
          }
        }
      >

      password_set: UbusMethod<{
        user: string
        password: string
      }>

      upgrade_test: UbusMethod<
        null,
        {
          code: string
          stdout?: string
          stderr?: string
        }
      >

      upgrade_start: UbusMethod<{
        keep?: boolean
      }>

      upgrade_clean: UbusMethod

      factory: UbusMethod

      reboot: UbusMethod
    }
  }
}
