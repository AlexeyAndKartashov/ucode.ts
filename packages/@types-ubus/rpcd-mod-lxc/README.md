**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-lxc/README.ru.md)

# `@types-ubus/rpcd-mod-lxc`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Type declarations for the `lxc` ubus object from OpenWrt's `rpcd-mod-lxc`,
including container lifecycle and information methods.

```sh
npm i -D @types-ubus/rpcd-mod-lxc
```

**OpenWrt runtime:** `rpcd-mod-lxc` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The package augments shared `IUbusMethods` and contains declarations only; it
does not run or manage containers.
