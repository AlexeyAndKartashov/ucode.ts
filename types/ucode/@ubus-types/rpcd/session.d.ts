import type { UbusMethod, UbusMethodWithAuth, TUbusRpcSessionArgs } from 'ubus'
import type { TUnknownObject, Prettify, LiteralUnion } from 'ucode-tsutils'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=session.c;h=195d07dd3780a7e2e93c9254b1af7a137bf864d4;hb=HEAD
 */

declare global {
  interface IUbusMethods {
    session: {
      create: UbusMethod<{ timeout?: number }, ISessionDump>

      /** use 'multiple' with empty args for list all sessions  */
      list: UbusMethod<TUbusRpcSessionArgs<true>, ISessionDump>

      grant: UbusMethodWithAuth<ISessionIclArgs>

      revoke: UbusMethodWithAuth<ISessionIclArgs>

      access:
        | UbusMethodWithAuth<null, ISessionAclDump>
        | UbusMethodWithAuth<
            {
              scope?: string
              object: string
              function: string
            },
            { access: boolean }
          >

      set: UbusMethodWithAuth<{
        values: TUnknownObject
      }>

      get: UbusMethodWithAuth<{ keys?: string[] }, { values: TUnknownObject }>

      unset: UbusMethodWithAuth<{ keys?: string[] }>

      destroy: UbusMethodWithAuth

      login: UbusMethod<
        {
          username: string
          password: string
          timeout?: number
        },
        ISessionDump
      >
    }
  }
}

interface ISessionIclArgs {
  /** @default 'ubus' */
  scope?: string
  /**
   * todo: ?
   * @example
   * ```
   * [
   *  ['objectName', 'functionName1', 'functionName2'],
   *  ['objectName2', 'functionName2', 'functionName3']
   * ]
   * ```
   */
  objects: string[][]
}

type ISessionDump = Prettify<
  TUbusRpcSessionArgs & {
    timeout: number
    /** uint64 */
    expires: number
    acls?: ISessionAclCommonDump
    data: TUnknownObject
  }
>

export type ISessionAclDump = Prettify<
  ISessionAclAccessGroupDump &
    ISessionAclAccessCgiIoDump &
    ISessionAclAccessFileDump &
    ISessionAclAccessUbusDump &
    ISessionAclUciDump &
    ISessionAclCommonDump
>

interface ISessionAclCommonDump {
  [scope: string]: Record<string, string[]>
}

// todo: acl
interface ISessionAclAccessGroupDump {
  'access-group': Record<LiteralUnion<'unauthenticated'>, ('read' | 'write')[]>
}

interface ISessionAclAccessCgiIoDump {
  'cgi-io': Record<LiteralUnion<'backup' | 'download' | 'exec' | 'list' | 'read' | 'upload'>, ('read' | 'write')[]>
}

interface ISessionAclAccessFileDump {
  file: Record<string, ('read' | 'write' | 'list' | 'exec')[]>
}

interface ISessionAclAccessUbusDump {
  ubus: Record<string, string[]>
}

interface ISessionAclUciDump {
  uci: Record<LiteralUnion<'*'>, string[]>
}
