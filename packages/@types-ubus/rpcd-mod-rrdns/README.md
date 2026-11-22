# `@types-ubus/rpcd-mod-rrdns`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for the `network.rrdns` ubus object from OpenWrt's
`rpcd-mod-rrdns`, including its reverse DNS `lookup` method.

```sh
pnpm add -D @types-ubus/rpcd-mod-rrdns
```

This is a types-only package that augments shared `IUbusMethods`; it does not
perform DNS lookups at runtime.
