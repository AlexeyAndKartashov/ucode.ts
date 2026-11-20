# @types-ubus/rpcd-mod-wireguard

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for the `wireguard` ubus object supplied by OpenWrt's
`rpcd-mod-wireguard`, including device status and peer information.

```sh
pnpm add -D @types-ubus/rpcd-mod-wireguard
```

The package augments shared `IUbusMethods` and contains declarations only; it
does not configure or query WireGuard at runtime.
