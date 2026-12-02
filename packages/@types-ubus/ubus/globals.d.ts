/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

interface IRpcd {}

interface IUbusMethods extends IRpcd {
  // [objectName: string]: {
  //   [methodName: string]: UbusHandler
  // }
}

/** https://hackmd.io/@rYMqzC-9Rxy0Isn3zClURg/H1BY98bRw */
interface IUbusNotifications {
  // [objectName: string]: {
  //   [eventName: string]: UbusHandler
  // }
}
/** https://hackmd.io/@rYMqzC-9Rxy0Isn3zClURg/H1BY98bRw */
interface IUbusEvents {
  // [eventName: string]: TUnknownObject
}
