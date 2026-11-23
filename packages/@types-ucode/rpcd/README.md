**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/rpcd/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/rpcd`

Type declarations for the ucode environment provided by [rpcd](https://github.com/openwrt/rpcd): the global `UBUS_STATUS_*` constants and the `RPCD` object map type.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/rpcd
```

**OpenWrt runtime:** `ucode`, `rpcd`. The `ucode` interpreter must be installed on the
router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
function check(status) {
  if (status === UBUS_STATUS_OK) return
  die(sprintf('ubus error %d\n', status))
}
```

The globals are available in rpcd ucode scripts; the package does not declare an importable module.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### Constants

`UBUS_STATUS_OK`, `UBUS_STATUS_INVALID_COMMAND`, `UBUS_STATUS_INVALID_ARGUMENT`, `UBUS_STATUS_METHOD_NOT_FOUND`, `UBUS_STATUS_NOT_FOUND`, `UBUS_STATUS_NO_DATA`, `UBUS_STATUS_PERMISSION_DENIED`, `UBUS_STATUS_TIMEOUT`, `UBUS_STATUS_NOT_SUPPORTED`, `UBUS_STATUS_UNKNOWN_ERROR`, `UBUS_STATUS_CONNECTION_FAILED`, `UBUS_STATUS_NO_MEMORY`, `UBUS_STATUS_PARSE_ERROR`, and `UBUS_STATUS_SYSTEM_ERROR`.

### Types

`RPCD` maps ubus object names to their implementations, using `UbusObjectImpl` from `ubus`.
