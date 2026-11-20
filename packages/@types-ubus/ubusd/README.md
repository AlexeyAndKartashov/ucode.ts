# @types-ubus/ubusd

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for the ubus daemon's package metadata and emitted ubus
events, including object add/remove and ACL sequence events. The package is
for **type checking only** and does not implement or run the ubus daemon.

```sh
pnpm add -D @types-ubus/ubusd
```

These declarations augment shared `IUbusEvents` and `ISystemPackages` types
from the common OpenWrt/ubus declarations.
