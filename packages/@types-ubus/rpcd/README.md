# @types-ubus/rpcd

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for ubus methods and events exposed by OpenWrt's `rpcd`,
including service/init control, RPC sessions, and UCI configuration.

```sh
pnpm add -D @types-ubus/rpcd
```

The package augments shared `IUbusMethods` declarations and is for
**type checking only**. Its subpath exports are `rc`, `session`, and `uci`.
