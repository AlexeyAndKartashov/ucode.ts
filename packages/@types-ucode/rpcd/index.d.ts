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
  import type { UbusObjectImpl } from 'ubus'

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

  export type RPCD = {
    [ObjectName in keyof IRpcd]: UbusObjectImpl<ObjectName>
  }

  export type { DeclareHandler } from '@types-ubus/ubus/types'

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
