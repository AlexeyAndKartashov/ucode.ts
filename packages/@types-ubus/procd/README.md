**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/procd/README.ru.md)

# `@types-ubus/procd`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for ubus interfaces provided by OpenWrt's `procd` service:
service management, system information and control, container operations, and
hotplug events.

```sh
npm i -D @types-ubus/procd
```

**OpenWrt runtime:** `procd` provides the service/API described here. This package
supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

This types-only package augments shared ubus methods and event declarations.
Subpath exports are `container`, `hotplug`, `service`, and `system`.
