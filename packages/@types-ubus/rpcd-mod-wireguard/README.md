# `@types-ubus/rpcd-mod-wireguard`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the `wireguard` ubus object supplied by OpenWrt's
`rpcd-mod-wireguard`, including device status and peer information.

```sh
pnpm add -D @types-ubus/rpcd-mod-wireguard
```

The package augments shared `IUbusMethods` and contains declarations only; it
does not configure or query WireGuard at runtime.
