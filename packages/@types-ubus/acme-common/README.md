**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/acme-common/README.ru.md)

# `@types-ubus/acme-common`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the OpenWrt `acme-common` package's ubus service events.
The package augments the shared `IUbusProcdServiceEvents` type with the
`acme.renew` and `acme.issue` events. It is for **type checking only**.

```sh
npm i -D @types-ubus/acme-common
```

**OpenWrt runtime:** `acme-common` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The declarations depend on shared OpenWrt and procd ubus types and add the
`acme-common` package to OpenWrt package metadata. They do not implement or
install the runtime service.
