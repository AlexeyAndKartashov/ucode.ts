import type { TUnknownObject, Expects, Maybe, IsExtends } from 'ucode-tsutils'
import type { UbusMethod, UbusNotification, TUnknownArgs, TUnknownRes } from 'ubus'

declare global {
  interface IUbusMethods {
    // [objectName: string]: {
    //   [methodName: string]: UbusMethod
    // }
  }

  /** https://hackmd.io/@rYMqzC-9Rxy0Isn3zClURg/H1BY98bRw */
  interface IUbusNotifications {
    // [objectName: string]: {
    //   [eventName: string]: UbusMethod
    // }
  }
  /** https://hackmd.io/@rYMqzC-9Rxy0Isn3zClURg/H1BY98bRw */
  interface IUbusEvents {
    // [eventName: string]: TUnknownObject
  }

  interface IUbusReturnTypesForFlatry {}
}

// prettier-ignore
type IUbusTest = Expects<
  // (
  //   | 'block'
  //   | 'container'
  //   | 'file'
  //   | 'iwinfo'
  //   | 'luci'
  //   | 'luci-rpc'
  //   | `hotplug.${THotplugSubsystemNames}`
  //   | 'network'
  //   | 'network.device'
  //   | 'network.interface'
  //   | `network.interface.${TInterfaceName}`
  //   | 'network.rrdns'
  //   | 'network.wireless'
  //   | 'rc'
  //   | 'rpc-sys'
  //   | 'service'
  //   | 'session'
  //   | 'system'
  //   | 'uci'
  //   | 'udebug'
  //   | 'umdns'
  //   | 'wireguard'
  //  ) extends infer ObjectName
  keyof IUbusMethods extends infer ObjectName
    ? ObjectName extends keyof IUbusMethods
      ? keyof IUbusMethods[ObjectName] extends infer MethodName extends keyof IUbusMethods[ObjectName]
        ? IUbusMethods[ObjectName][MethodName] extends any
          ? IsExtends<IUbusMethods[ObjectName][MethodName], UbusMethod<TUnknownArgs, TUnknownRes>>
          : never
        : never
      : true
    : true
>

// prettier-ignore
type IUbusNotificationsTest = Expects<
  // (
  //   | 'block'
  //   | 'network'
  //   | 'network.interface'
  //   | `network.interface.${TInterfaceName}`
  //   | 'service'
  //   | 'system'
  //   | 'udebug'
  //   | 'umdns'
  //  ) extends infer ObjectName
  keyof IUbusNotifications extends infer ObjectName
    ? ObjectName extends keyof IUbusNotifications
      ? keyof IUbusNotifications[ObjectName] extends infer MethodName extends keyof IUbusNotifications[ObjectName]
        ? IsExtends<IUbusNotifications[ObjectName][MethodName], UbusNotification<TUnknownArgs, TUnknownRes>>
        : never
      : true
    : true
>

// prettier-ignore
type IUbusEventsTest = Expects<
  keyof IUbusEvents extends infer EventName extends keyof IUbusEvents
    ? IsExtends<IUbusEvents[EventName], Maybe<TUnknownObject>>
    : never
>
