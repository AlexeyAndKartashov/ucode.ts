# @types-ubus/acme-common

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for the OpenWrt `acme-common` package's ubus service events.
The package augments the shared `IUbusProcdServiceEvents` type with the
`acme.renew` and `acme.issue` events. It is for **type checking only**.

```sh
pnpm add -D @types-ubus/acme-common
```

The declarations depend on shared OpenWrt and procd ubus types and add the
`acme-common` package to OpenWrt package metadata. They do not implement or
install the runtime service.
