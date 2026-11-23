**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/rpcd-mod-iwinfo/README.ru.md)

# `@types-ubus/rpcd-mod-iwinfo`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the `iwinfo` ubus object from OpenWrt's
`rpcd-mod-iwinfo`. They cover wireless device information, status, scan
results, and related radio details.

```sh
npm i -D @types-ubus/rpcd-mod-iwinfo
```

**OpenWrt runtime:** `rpcd-mod-iwinfo` provides the service/API described here. This
package supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The declarations augment shared `IUbusMethods`. This package is for
**type checking only** and does not provide wireless inspection functionality.
