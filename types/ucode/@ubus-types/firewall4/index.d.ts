import type { MaybeArray, TUnknownObject } from 'ucode-tsutils'

/**
 * `firewall4`
 *
 * https://git.openwrt.org/?p=project/firewall4.git;a=summary
 * https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/network/config/firewall4/Makefile#L7
 */

declare global {
  interface IUbusServiceData {
    /**
     * https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l687
     *
     * Supported config types:
     * - [ipset](https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l762)
     * - [rule](https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l779)
     * - [redirect](https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l794)
     * - [nat](https://git.openwrt.org/?p=project/firewall4.git;a=blob;f=root/usr/share/ucode/fw4.uc;h=690deb0a5e4aab1b160b2107d7ff4dd675351477;hb=HEAD#l802)
     */
    firewall: MaybeArray<TUnknownObject>
  }
}

export {}
