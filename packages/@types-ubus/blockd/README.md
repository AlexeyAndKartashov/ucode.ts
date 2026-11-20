# @types-ubus/blockd

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for the `block` ubus object provided by OpenWrt's
`blockd` service. The `block` method types cover storage hotplug, mount,
unmount, device information, and related operations.

```sh
pnpm add -D @types-ubus/blockd
```

This package augments the shared `IUbusMethods` declarations and is for
**type checking only**; it does not provide the `blockd` service.
