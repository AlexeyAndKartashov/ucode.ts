**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/ubusd/README.ru.md)

# `@types-ubus/ubusd`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the ubus daemon's package metadata and emitted ubus
events, including object add/remove and ACL sequence events. The package is
for **type checking only** and does not implement or run the ubus daemon.

```sh
npm i -D @types-ubus/ubusd
```

**OpenWrt runtime:** `ubus` provides the service/API described here. This package supplies
types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

These declarations augment shared `IUbusEvents` and `ISystemPackages` types
from the common OpenWrt/ubus declarations.
