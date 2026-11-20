# @types-ubus/luci-base

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for ubus methods and events provided by OpenWrt's
`luci-base` package, including the `luci` object. This package is for
**type checking only**; it does not contain LuCI runtime code.

```sh
pnpm add -D @types-ubus/luci-base
```

The package augments the shared `IUbusMethods` declarations. Its
`@types-ubus/luci-base/luci` export contains the `IUbusMethodsLuci` interface.
