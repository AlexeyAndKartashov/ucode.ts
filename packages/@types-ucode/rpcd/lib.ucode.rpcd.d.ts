/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-ucode/ucode" />
/// <reference types="@types-ucode/ucode-mod-ubus" />
import type {
  STATUS_CONNECTION_FAILED,
  STATUS_INVALID_ARGUMENT,
  STATUS_INVALID_COMMAND,
  STATUS_METHOD_NOT_FOUND,
  STATUS_NOT_FOUND,
  STATUS_NOT_SUPPORTED,
  STATUS_NO_DATA,
  STATUS_NO_MEMORY,
  STATUS_OK,
  STATUS_PARSE_ERROR,
  STATUS_PERMISSION_DENIED,
  STATUS_SYSTEM_ERROR,
  STATUS_TIMEOUT,
  STATUS_UNKNOWN_ERROR,
  UbusObjectImpl,
} from 'ubus'

export type RPCD = {
  [ObjectName in keyof IUbusMethods]?: UbusObjectImpl<ObjectName>
}

declare global {
  /** "Success" */
  const UBUS_STATUS_OK: typeof STATUS_OK
  /** "Invalid command" */
  const UBUS_STATUS_INVALID_COMMAND: typeof STATUS_INVALID_COMMAND
  /** "Invalid argument" */
  const UBUS_STATUS_INVALID_ARGUMENT: typeof STATUS_INVALID_ARGUMENT
  /** "Method not found" */
  const UBUS_STATUS_METHOD_NOT_FOUND: typeof STATUS_METHOD_NOT_FOUND
  /** "Not found" */
  const UBUS_STATUS_NOT_FOUND: typeof STATUS_NOT_FOUND
  /** "No response" */
  const UBUS_STATUS_NO_DATA: typeof STATUS_NO_DATA
  /** "Permission denied" */
  const UBUS_STATUS_PERMISSION_DENIED: typeof STATUS_PERMISSION_DENIED
  /** "Request timed out" */
  const UBUS_STATUS_TIMEOUT: typeof STATUS_TIMEOUT
  /** "Operation not supported" */
  const UBUS_STATUS_NOT_SUPPORTED: typeof STATUS_NOT_SUPPORTED
  /** "Unknown error" */
  const UBUS_STATUS_UNKNOWN_ERROR: typeof STATUS_UNKNOWN_ERROR
  /** "Connection failed" */
  const UBUS_STATUS_CONNECTION_FAILED: typeof STATUS_CONNECTION_FAILED
  /** "Out of memory" */
  const UBUS_STATUS_NO_MEMORY: typeof STATUS_NO_MEMORY
  /** "Parsing message data failed" */
  const UBUS_STATUS_PARSE_ERROR: typeof STATUS_PARSE_ERROR
  /** "System error" */
  const UBUS_STATUS_SYSTEM_ERROR: typeof STATUS_SYSTEM_ERROR
}
