# `@types-ubus/netifd`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the `netifd` ubus API: the `network`,
`network.device`, `network.interface`, and `network.wireless` objects. The
package is for **type checking only** and does not configure or manage network
interfaces at runtime.

```sh
pnpm add -D @types-ubus/netifd
```

The package augments shared `IUbusMethods` and notification declarations. Its
subpath exports are `network`, `network.device`, `network.interface`, and
`network.wireless`.
