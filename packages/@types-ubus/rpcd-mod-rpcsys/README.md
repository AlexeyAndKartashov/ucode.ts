# @types-ubus/rpcd-mod-rpcsys

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for the `rpc-sys` ubus object from OpenWrt's
`rpcd-mod-rpcsys`. They cover system package listing, password updates,
firmware upgrade checks, and related system operations.

```sh
pnpm add -D @types-ubus/rpcd-mod-rpcsys
```

This package augments the shared `IUbusMethods` declarations; it does not
execute RPC requests or perform upgrades.
