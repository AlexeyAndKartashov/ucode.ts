# `@types-ubus/ubus`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Shared type declarations for ubus method signatures, notifications, and RPC
sessions. Other `@types-ubus/*` packages build on this package to add the
methods and events of individual OpenWrt services. It is for **type checking
only**.

```sh
pnpm add -D @types-ubus/ubus
```

The `@types-ubus/ubus/types` subpath exports helpers such as `DeclareHandler`,
`DeclareHandlerWithAuth`, `UbusHandler`, and `UbusEventData`. The root entry
declares the shared `IUbusMethods` and related global interfaces; it does not
implement the ubus protocol.
