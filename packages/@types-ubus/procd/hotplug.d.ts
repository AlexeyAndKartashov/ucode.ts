/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference types="@types-owrt/owrt" />
import type { DeclareHandler, TUnknownArgs, TUnknownRes } from '@types-ubus/ubus/types'

export type THotplugObjectNames = `hotplug.${ISystem['hotplugSubsystems']}`

export interface IUbusMethodsHotplug {
  /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=hotplug-dispatch.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l332 */
  [k: THotplugObjectNames]: {
    call: DeclareHandler<
      {
        /**
         * `ENV_NAME=value`[]
         *
         * https://git.openwrt.org/?p=project/procd.git;a=blob;f=hotplug-dispatch.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l222
         */
        env: string[]
      },
      TUnknownRes
    >
  }
}

export interface IUbusNotificationsHotplug {
  /** https://git.openwrt.org/?p=project/procd.git;a=blob;f=hotplug-dispatch.c;hb=3b3501abb63d9aa59ccc20acf5f2c2be48190b25#l470 */
  [k: THotplugObjectNames]: {
    event: DeclareHandler<TUnknownArgs, TUnknownRes>
  }
}
