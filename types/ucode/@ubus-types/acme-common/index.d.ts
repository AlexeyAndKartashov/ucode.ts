/**
 * `acme-common`
 *
 * https://github.com/openwrt/packages/blob/openwrt-24.10/net/acme-common/Makefile#L10
 */

declare global {
  interface IUbusServiceEvents {
    /** https://github.com/openwrt/packages/blob/openwrt-24.10/net/acme-common/files/acme-notify.sh#L12 */
    'acme.renew': {}

    /** https://github.com/openwrt/packages/blob/openwrt-24.10/net/acme-common/files/acme-notify.sh#L15 */
    'acme.issue': {}
  }
}

export {}
