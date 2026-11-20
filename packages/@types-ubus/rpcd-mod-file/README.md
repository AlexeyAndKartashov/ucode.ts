# @types-ubus/rpcd-mod-file

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for the `file` ubus object from OpenWrt's `rpcd-mod-file`.
They describe authenticated file operations such as `read`, `write`, `list`,
`stat`, `lstat`, `md5`, `remove`, and `exec`.

```sh
pnpm add -D @types-ubus/rpcd-mod-file
```

This package augments `IUbusMethods` and contains declarations only; it does
not perform filesystem or RPC operations.
