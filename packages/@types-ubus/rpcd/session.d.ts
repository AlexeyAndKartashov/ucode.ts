/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { LiteralUnion, Prettify, TUnknownObject } from '@aak-core/types'
import type { DeclareHandler, DeclareHandlerWithAuth, TUbusRpcSessionArgs } from '@types-ubus/ubus/types'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=session.c;h=195d07dd3780a7e2e93c9254b1af7a137bf864d4;hb=HEAD
 */

export interface IUbusMethodsSession {
  session: {
    create: DeclareHandler<{ timeout?: number }, ISessionDump>

    /** use 'multiple' with empty args for list all sessions  */
    list: DeclareHandler<Partial<TUbusRpcSessionArgs>, ISessionDump>

    grant: DeclareHandlerWithAuth<ISessionIclArgs, null>

    revoke: DeclareHandlerWithAuth<ISessionIclArgs, null>

    access:
      | DeclareHandlerWithAuth<null, ISessionAclDump>
      | DeclareHandlerWithAuth<
          {
            scope?: string
            object: string
            function: string
          },
          { access: boolean }
        >

    set: DeclareHandlerWithAuth<
      {
        values: TUnknownObject
      },
      null
    >

    get: DeclareHandlerWithAuth<{ keys?: string[] }, { values: TUnknownObject }>

    unset: DeclareHandlerWithAuth<{ keys?: string[] }, null>

    destroy: DeclareHandlerWithAuth<null, null>

    login: DeclareHandler<
      {
        username: string
        password: string
        timeout?: number
      },
      ISessionDump
    >
  }
}

export type ISessionIclArgs = {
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

// prettier-ignore
export type ISessionDump = Prettify<
  & TUbusRpcSessionArgs
  & {
    timeout: number
    /** uint64 */
    expires: number
    acls?: ISessionAclCommonDump
    data: TUnknownObject
  }
>

// prettier-ignore
export type ISessionAclDump = Prettify<
  & ISessionAclAccessGroupDump
  & ISessionAclAccessCgiIoDump
  & ISessionAclAccessFileDump
  & ISessionAclAccessUbusDump
  & ISessionAclUciDump
  & ISessionAclCommonDump
>

export type ISessionAclCommonDump = {
  [scope: string]: Record<string, string[]>
}

// todo: acl
export type ISessionAclAccessGroupDump = {
  'access-group': Record<LiteralUnion<'unauthenticated'>, ('read' | 'write')[]>
}

export type ISessionAclAccessCgiIoDump = {
  'cgi-io': Record<LiteralUnion<'backup' | 'download' | 'exec' | 'list' | 'read' | 'upload'>, ('read' | 'write')[]>
}

export type ISessionAclAccessFileDump = {
  file: Record<string, ('read' | 'write' | 'list' | 'exec')[]>
}

export type ISessionAclAccessUbusDump = {
  ubus: Record<string, string[]>
}

export type ISessionAclUciDump = {
  uci: Record<LiteralUnion<'*'>, string[]>
}
