**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/umdns/README.ru.md)

# `@types-ubus/umdns`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the `umdns` ubus object provided by OpenWrt's mDNS
service, including configuration, query, and record-fetch methods.

```sh
npm i -D @types-ubus/umdns
```

**OpenWrt runtime:** `umdns` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The declarations augment shared `IUbusMethods`; they do not provide an mDNS
runtime.
