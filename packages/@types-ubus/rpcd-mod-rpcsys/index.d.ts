/**
 * `rpcd-mod-rpcsys`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/rpcd/Makefile#L103
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />

interface ISystemPackages {
  'rpcd-mod-rpcsys': never
}

type __IUbusMethodsRpcSys = import('./rpc-sys').IUbusMethodsRpcSys
interface IUbusMethods extends __IUbusMethodsRpcSys {}
