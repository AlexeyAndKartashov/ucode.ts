/**
 * `rpcd-mod-iwinfo`
 *
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/rpcd/Makefile#L103
 */

/// <reference types="@types-owrt/owrt" />
/// <reference types="@types-ubus/ubus" />

interface ISystemPackages {
  'rpcd-mod-iwinfo': never
}

type __IUbusMethodsIwinfo = import('./iwinfo').IUbusMethodsIwinfo
interface IUbusMethods extends __IUbusMethodsIwinfo {}
