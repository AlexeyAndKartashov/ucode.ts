import type { UbusMethod, UbusNotification } from 'ubus'
import type { TUnknownObject, WholeObjectOrNothing } from 'ucode-tsutils'

declare global {
  interface IUbusMethods {
    /** https://git.openwrt.org/?p=project/mdnsd.git;a=blob;f=ubus.c;h=031955455a9db4bfef494fb3f62d29ffc821d10e;hb=c5ca22a71b2ecb83a2a28b46391dac443be315c2#l366 */
    umdns: {
      set_config: UbusMethod<{
        interfaces: string[]
        keep?: boolean
      }>

      query: UbusMethod<{
        question?: string
        interface: string
        type?: number
      }>

      fetch: UbusMethod<
        {
          question?: string
          interface?: string
          type?: number
        },
        {
          records: Array<
            {
              name: string
              type: string
              ttl: number
            } & (
              | { data: string[] } /** txt type */
              /** srv type */
              | WholeObjectOrNothing<{
                  priority: number
                  weight: number
                  port: number
                  target: string
                }>
              /** ptr/a/aaaa types */
              | { target?: string }
            )
          >
        }
      >

      browse: UbusMethod<
        {
          service?: string
          array?: boolean
          /** `true` by default */
          address?: boolean
        },
        {
          // todo `cache_dump_records`
          // https://git.openwrt.org/?p=project/mdnsd.git;a=blob;f=ubus.c;h=031955455a9db4bfef494fb3f62d29ffc821d10e;hb=c5ca22a71b2ecb83a2a28b46391dac443be315c2#l187
          [name: string]: {
            [name: string]: {
              iface?: string
            } & TUnknownObject
          }
        }
      >

      announcements: UbusMethod<
        null,
        {
          [service: string]: {
            [id: string]: {
              port: number
              txt: string[]
            }
          }
        }
      >

      update: UbusMethod

      hosts: UbusMethod<
        { array?: boolean },
        {
          // todo `cache_dump_records`
          [record: string]: TUnknownObject
        }
      >

      reload: UbusMethod
    }
  }

  interface IUbusNotifications {
    /** https://git.openwrt.org/?p=project/mdnsd.git;a=blob;f=ubus.c;h=031955455a9db4bfef494fb3f62d29ffc821d10e;hb=c5ca22a71b2ecb83a2a28b46391dac443be315c2#l270 */
    umdns: {
      set_config: UbusNotification<null>
    }
  }

  interface IUbusServiceData {
    /** https://git.openwrt.org/?p=project/mdnsd.git;a=blob;f=service.c;h=9d3767b3f6b8d630326ea83a17269f8f813a0be5;hb=c5ca22a71b2ecb83a2a28b46391dac443be315c2#l370 */
    mdns: {
      [serviceName: string]:
        | { hostname: string }
        | {
            service: string
            port: number
            txt?: string[]
            instance?: string
          }
    }
  }
}
