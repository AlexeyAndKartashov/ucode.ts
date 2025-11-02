/**
 * `netifd`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/network/config/netifd/Makefile#L3
 *
 * https://openwrt.org/docs/guide-user/network/ucicheatsheet
 * https://openwrt.org/docs/guide-user/network/network_configuration
 * https://openwrt.org/docs/guide-user/network/network_interface_alias
 */

//// <reference path="network.d.ts" />
//// <reference path="network.device.d.ts" />
//// <reference path="network.interface.d.ts" />
//// <reference path="network.wireless.d.ts" />

export type * from './network.d.ts'
export type * from './network.device.d.ts'
export type * from './network.interface.d.ts'
export type * from './network.wireless.d.ts'
