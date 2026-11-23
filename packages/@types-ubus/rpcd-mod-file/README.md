**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-file/README.ru.md)

# `@types-ubus/rpcd-mod-file`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Type declarations for the `file` ubus object from OpenWrt's `rpcd-mod-file`.
They describe authenticated file operations such as `read`, `write`, `list`,
`stat`, `lstat`, `md5`, `remove`, and `exec`.

```sh
npm i -D @types-ubus/rpcd-mod-file
```

**OpenWrt runtime:** `rpcd-mod-file` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

This package augments `IUbusMethods` and contains declarations only; it does
not perform filesystem or RPC operations.
