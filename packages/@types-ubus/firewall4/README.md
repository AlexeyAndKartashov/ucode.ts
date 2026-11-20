# @types-ubus/firewall4

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for OpenWrt's `firewall4` package metadata and its procd
service configuration data. This package is for **type checking only** and
does not provide firewall functionality.

```sh
pnpm add -D @types-ubus/firewall4
```

The package augments `ISystemPackages` and `IUbusProcdServiceData`. Use it
together with the shared OpenWrt and ubus declarations when typing service
configuration.
