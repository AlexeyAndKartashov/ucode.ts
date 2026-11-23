**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-rrdns/README.ru.md)

# `@types-ubus/rpcd-mod-rrdns`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Type declarations for the `network.rrdns` ubus object from OpenWrt's
`rpcd-mod-rrdns`, including its reverse DNS `lookup` method.

```sh
npm i -D @types-ubus/rpcd-mod-rrdns
```

**OpenWrt runtime:** `rpcd-mod-rrdns` provides the service/API described here. This
package supplies types only.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

This is a types-only package that augments shared `IUbusMethods`; it does not
perform DNS lookups at runtime.
