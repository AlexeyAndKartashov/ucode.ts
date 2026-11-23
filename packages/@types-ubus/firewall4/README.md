**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/firewall4/README.ru.md)

# `@types-ubus/firewall4`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for OpenWrt's `firewall4` package metadata and its procd
service configuration data. This package is for **type checking only** and
does not provide firewall functionality.

```sh
npm i -D @types-ubus/firewall4
```

**OpenWrt runtime:** `firewall4` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The package augments `ISystemPackages` and `IUbusProcdServiceData`. Use it
together with the shared OpenWrt and ubus declarations when typing service
configuration.
