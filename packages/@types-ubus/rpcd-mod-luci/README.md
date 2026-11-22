# `@types-ubus/rpcd-mod-luci`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the `luci-rpc` ubus object provided by OpenWrt's
`rpcd-mod-luci` package. The declarations cover LuCI RPC helpers for querying
network, wireless, and host information.

```sh
pnpm add -D @types-ubus/rpcd-mod-luci
```

This types-only package augments shared `IUbusMethods`. The `luci-rpc`
subpath exports the `IUbusMethodsLuciRpc` interface.
