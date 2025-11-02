import type { TUnknownObject, TStrictEmptyObject } from 'ucode-tsutils'
import type { UbusMethod } from 'ubus'
import type { TUbusNetifdValidate } from './network'

declare global {
  interface IUbusMethods {
    /** https://git.openwrt.org/?p=project/netifd.git;a=blob;f=ubus.c;h=e2aa3f80b7e1493ffe7eafda6808604fdb5c243c;hb=refs/heads/openwrt-23.05#l1355  */
    'network.wireless': {
      up: UbusMethod<{ device?: string }>

      down: UbusMethod<{ device?: string }>

      reconf: UbusMethod<{ device?: string }>

      status: UbusMethod<
        { device?: string },
        {
          [deviceName: string]: {
            up: boolean
            pending: boolean
            autostart: boolean
            disabled: boolean
            retry_setup_failed: boolean
            config: unknown
            interfaces: Array<{
              section?: string
              ifname?: string
              config: unknown
              vlans: Array<{
                section?: string
                ifname?: string
                config: unknown
              }>
              stations: Array<{
                section?: string
                config: unknown
              }>
            }>
          }
        }
      >

      notify:
        | UbusMethod<{
            device: string
            command: NOTIFY_CMD_UP
            data: TStrictEmptyObject
          }>
        | UbusMethod<
            {
              device: string
              command: NOTIFY_CMD_SET_DATA
            } & (
              | { data: TUnknownObject }
              | {
                  interface: string
                  data: { ifname?: string }
                }
              | {
                  vlan: string
                  data: { ifname?: string }
                }
            )
          >
        | UbusMethod<{
            device: string
            command: NOTIFY_CMD_PROCESS_ADD
            data: {
              exe: string
              pid: number
              required?: boolean
              keep?: boolean
            }
          }>
        | UbusMethod<{
            device: string
            command: NOTIFY_CMD_PROCESS_KILL_ALL
            data: {
              signal?: number
              immediate?: boolean
            }
          }>
        | UbusMethod<{
            device: string
            command: NOTIFY_CMD_SET_RETRY
            data: {
              retry?: number
            }
          }>

      get_validate: UbusMethod<
        { device?: string },
        {
          [deviceName: string]: {
            device: TUbusNetifdValidate
            interface: TUbusNetifdValidate
          }
        }
      >
    }
  }
}

type NOTIFY_CMD_UP = 0
type NOTIFY_CMD_SET_DATA = 1
type NOTIFY_CMD_PROCESS_ADD = 2
type NOTIFY_CMD_PROCESS_KILL_ALL = 3
type NOTIFY_CMD_SET_RETRY = 4
