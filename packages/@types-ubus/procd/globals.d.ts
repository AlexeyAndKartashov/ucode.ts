/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/** https://git.openwrt.org/?p=project/procd.git;a=blob;f=service/service.c;h=831f075a33f0f3387cde258ad6e36b8125bafcaf;hb=HEAD#l791 */
interface IUbusProcdServiceEvents {}

interface IUbusProcdServiceData {
  // [serviceName: string]: unknown
}

// todo test globals like ubus's globals
