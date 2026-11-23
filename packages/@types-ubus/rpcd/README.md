**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/rpcd/README.ru.md)

# `@types-ubus/rpcd`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for ubus methods and events exposed by OpenWrt's `rpcd`,
including service/init control, RPC sessions, and UCI configuration.

```sh
npm i -D @types-ubus/rpcd
```

**OpenWrt runtime:** `rpcd` provides the service/API described here. This package supplies
types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The package augments shared `IUbusMethods` declarations and is for
**type checking only**. Its subpath exports are `rc`, `session`, and `uci`.
