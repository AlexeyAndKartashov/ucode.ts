**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/luci-base/README.ru.md)

# `@types-ubus/luci-base`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Type declarations for ubus methods and events provided by OpenWrt's
`luci-base` package, including the `luci` object. This package is for
**type checking only**; it does not contain LuCI runtime code.

```sh
npm i -D @types-ubus/luci-base
```

**OpenWrt runtime:** `luci-base` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The package augments the shared `IUbusMethods` declarations. Its
`@types-ubus/luci-base/luci` export contains the `IUbusMethodsLuci` interface.
