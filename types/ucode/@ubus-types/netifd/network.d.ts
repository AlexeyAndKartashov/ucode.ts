import type { UbusMethod } from 'ubus'

/**
 * https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=64bd87465dd71c7428ad410e2a37a660dd6d45fc;hb=HEAD#l218
 */

declare global {
  interface IUbusMethods {
    network: {
      restart: UbusMethod

      reload: UbusMethod

      add_host_route: UbusMethod<
        {
          target: string
          v6?: boolean
          interface?: string
          exclude?: boolean
        },
        { interface: string }
      >

      get_proto_handlers: UbusMethod<
        null,
        {
          [proto: string]: {
            validate: TUbusNetifdValidate
            immediate: boolean
            no_device: boolean
            init_available: boolean
            renew_available: boolean
            force_link_default: boolean
            last_error: boolean
            teardown_on_l3_link_down: boolean
            no_task: boolean
          }
        }
      >

      add_dynamic: UbusMethod<
        {
          name: string
        } & TIFaceDynamicConfig
      >

      /**
       * `int target_netns_fd = ubus_request_get_caller_fd(req);`
       */
      // todo: check (null | TEmptyObject) | { ... }
      netns_updown: UbusMethod<
        | {
            start?: undefined
            jail?: undefined
          }
        | {
            start: boolean
            jail: string
          }
      >
    }
  }
}

type TIFaceDynamicConfig = (
  | { device: string }
  /** Backward compatibility */
  | { ifname: string }
) & {
  proto?: string
  auto?: boolean
  zone?: string
  jail?: string
  jail_device?: string
  jail_ifname?: string
  host_device?: string
  defaultroute?: boolean
  peerdns?: boolean
  metric?: number
  dns?: string[]
  renew?: boolean
  dns_search?: string[]
  dns_metric?: number
  // interface: string // not applied here (only for alias from uci config)
  ip6assig?: number
  ip6hint?: string
  ip4table?: string
  ip6table?: string
  ip6class?: string[]
  delegate?: boolean
  ip6ifaceid?: string
  force_link?: boolean
  ip6weight?: number
  tags?: unknown[]
}

export type TUbusNetifdValidate = Record<string, string>
