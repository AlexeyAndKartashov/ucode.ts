**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-rpcsys/README.ru.md)

# `@types-ubus/rpcd-mod-rpcsys`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Type declarations for the `rpc-sys` ubus object from OpenWrt's
`rpcd-mod-rpcsys`. They cover system package listing, password updates,
firmware upgrade checks, and related system operations.

```sh
npm i -D @types-ubus/rpcd-mod-rpcsys
```

**OpenWrt runtime:** `rpcd-mod-rpcsys` provides the service/API described here. This
package supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

This package augments the shared `IUbusMethods` declarations; it does not
execute RPC requests or perform upgrades.
