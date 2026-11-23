**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/openwrt.ucode/README.ru.md)

# `openwrt.ucode`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

OpenWrt-specific utility library for the **[ucode](https://ucode.mein.io/) runtime**. It groups helpers
for board information, network and storage queries, users and groups, LEDs,
system metadata, configuration reloads, and simple or procd-managed services.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown).

```sh
npm i openwrt.ucode
```

```ts
import { getBoard, networkGetIpAddr, reloadConfig } from 'openwrt.ucode'
```

The functions operate on OpenWrt system facilities and configuration; they are
not portable Node.js utilities. Review the function signatures and target
firmware requirements before invoking operations that change system state.
