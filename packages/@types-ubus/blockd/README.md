**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/blockd/README.ru.md)

# `@types-ubus/blockd`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the `block` ubus object provided by OpenWrt's
`blockd` service. The `block` method types cover storage hotplug, mount,
unmount, device information, and related operations.

```sh
npm i -D @types-ubus/blockd
```

**OpenWrt runtime:** `block-mount` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

This package augments the shared `IUbusMethods` declarations and is for
**type checking only**; it does not provide the `blockd` service.
