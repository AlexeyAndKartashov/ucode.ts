# @types-ubus/procd

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

Type declarations for ubus interfaces provided by OpenWrt's `procd` service:
service management, system information and control, container operations, and
hotplug events.

```sh
pnpm add -D @types-ubus/procd
```

This types-only package augments shared ubus methods and event declarations.
Subpath exports are `container`, `hotplug`, `service`, and `system`.
