**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/rpcd-mod-wireguard/README.ru.md)

# `@types-ubus/rpcd-mod-wireguard`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the `wireguard` ubus object supplied by OpenWrt's
`rpcd-mod-wireguard`, including device status and peer information.

```sh
npm i -D @types-ubus/rpcd-mod-wireguard
```

**OpenWrt runtime:** `rpcd-mod-wireguard` provides the service/API described here. This
package supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The package augments shared `IUbusMethods` and contains declarations only; it
does not configure or query WireGuard at runtime.
