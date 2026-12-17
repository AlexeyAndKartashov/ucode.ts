/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ubus/rpcd" />

///// <reference path="lib.ucode.rpcd.d.ts" />

interface ISystemPackages {
  rpcd: never
}

declare module 'rpcd' {
  import type { Pretty } from '@aak-core/types'
  import type { UbusHandler, UbusHandlerArgs, UbusHandlerRes } from '@types-ubus/ubus/types'
  import type {
    IsOptionalUbusMethodArgsImpl,
    NormalizeUbusHandlerArgsInfo,
    TUbusMethods,
    UbusMethodArgsImpl,
    UbusMethodRequestInfo,
  } from 'ubus'

  export type {
    STATUS_OK,
    STATUS_INVALID_COMMAND,
    STATUS_INVALID_ARGUMENT,
    STATUS_METHOD_NOT_FOUND,
    STATUS_NOT_FOUND,
    STATUS_NO_DATA,
    STATUS_PERMISSION_DENIED,
    STATUS_TIMEOUT,
    STATUS_NOT_SUPPORTED,
    STATUS_UNKNOWN_ERROR,
    STATUS_CONNECTION_FAILED,
    STATUS_NO_MEMORY,
    STATUS_PARSE_ERROR,
    STATUS_SYSTEM_ERROR,
  } from 'ubus'

  export type { DeclareHandler } from '@types-ubus/ubus/types'

  export type RPCD = {
    [ObjectName in keyof IRpcd]: UbusObjectImpl<ObjectName>
  }

  export type UbusObjectImpl<ObjectName extends keyof TUbusMethods> = {
    [MethodName in keyof TUbusMethods[ObjectName]]: UbusMethodImpl<ObjectName, MethodName>
  }

  export type UbusMethodImpl<ObjectName extends keyof TUbusMethods, MethodName extends keyof TUbusMethods[ObjectName]> = _UbusMethodImpl<
    ObjectName,
    MethodName
  >
  type _UbusMethodImpl<
    ObjectName extends keyof TUbusMethods,
    MethodName extends keyof TUbusMethods[ObjectName],
    Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName> = UbusHandler<TUbusMethods, ObjectName, MethodName>,
    HandlerArgs extends UbusHandlerArgs<Handler> = UbusHandlerArgs<Handler>,
    HandlerRes extends UbusHandlerRes<Handler, HandlerArgs> = UbusHandlerRes<Handler, HandlerArgs>,
    ArgsImpl extends UbusMethodArgsImpl<Handler> = UbusMethodArgsImpl<Handler>,
  > = Pretty<
    // prettier-ignore
    (IsOptionalUbusMethodArgsImpl<ArgsImpl> extends true
      ? { args?: ArgsImpl | null }
      : { args: ArgsImpl }
    ) & {
      call: (
        request: Pretty<
          {
            info: UbusMethodRequestInfo<ObjectName, MethodName>
            args: NormalizeUbusHandlerArgsInfo<HandlerArgs>
          } & IRpcdRequest<HandlerRes> // IUbusRequest<ObjectName, HandlerRes>
        >,
      ) => HandlerRes | void
    }
  >

  export interface IRpcdRequest<Res> {
    reply(res: Res, rcode?: number | null): null

    error(rcode: number): null
  }

  // global {
  //   /** "Success" */
  //   const UBUS_STATUS_OK: typeof STATUS_OK
  //   /** "Invalid command" */
  //   const UBUS_STATUS_INVALID_COMMAND: typeof STATUS_INVALID_COMMAND
  //   /** "Invalid argument" */
  //   const UBUS_STATUS_INVALID_ARGUMENT: typeof STATUS_INVALID_ARGUMENT
  //   /** "Method not found" */
  //   const UBUS_STATUS_METHOD_NOT_FOUND: typeof STATUS_METHOD_NOT_FOUND
  //   /** "Not found" */
  //   const UBUS_STATUS_NOT_FOUND: typeof STATUS_NOT_FOUND
  //   /** "No response" */
  //   const UBUS_STATUS_NO_DATA: typeof STATUS_NO_DATA
  //   /** "Permission denied" */
  //   const UBUS_STATUS_PERMISSION_DENIED: typeof STATUS_PERMISSION_DENIED
  //   /** "Request timed out" */
  //   const UBUS_STATUS_TIMEOUT: typeof STATUS_TIMEOUT
  //   /** "Operation not supported" */
  //   const UBUS_STATUS_NOT_SUPPORTED: typeof STATUS_NOT_SUPPORTED
  //   /** "Unknown error" */
  //   const UBUS_STATUS_UNKNOWN_ERROR: typeof STATUS_UNKNOWN_ERROR
  //   /** "Connection failed" */
  //   const UBUS_STATUS_CONNECTION_FAILED: typeof STATUS_CONNECTION_FAILED
  //   /** "Out of memory" */
  //   const UBUS_STATUS_NO_MEMORY: typeof STATUS_NO_MEMORY
  //   /** "Parsing message data failed" */
  //   const UBUS_STATUS_PARSE_ERROR: typeof STATUS_PARSE_ERROR
  //   /** "System error" */
  //   const UBUS_STATUS_SYSTEM_ERROR: typeof STATUS_SYSTEM_ERROR
  // }
}
