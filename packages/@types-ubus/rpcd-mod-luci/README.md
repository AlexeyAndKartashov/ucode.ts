**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-luci/README.ru.md)

# `@types-ubus/rpcd-mod-luci`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Type declarations for the `luci-rpc` ubus object provided by OpenWrt's
`rpcd-mod-luci` package. The declarations cover LuCI RPC helpers for querying
network, wireless, and host information.

```sh
npm i -D @types-ubus/rpcd-mod-luci
```

**OpenWrt runtime:** `rpcd-mod-luci` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

This types-only package augments shared `IUbusMethods`. The `luci-rpc`
subpath exports the `IUbusMethodsLuciRpc` interface.
