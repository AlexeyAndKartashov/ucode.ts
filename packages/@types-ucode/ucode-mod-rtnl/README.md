**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-rtnl/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

> **STUB: the declarations for this module are incomplete.** Requests and
> netlink message payloads are typed as `unknown`, and the command, group, and
> attribute constants are not exported yet.

# `@types-ucode/ucode-mod-rtnl`

Type declarations for the `rtnl` module of ucode. It provides access to the Linux routing netlink API.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-rtnl
```

**OpenWrt runtime:** `ucode`, `ucode-mod-rtnl`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { error, request } from 'rtnl'

const result = request(18 /* RTM_GETLINK */)
if (result == null) warn(error())
```

The module is provided at runtime by the `ucode-mod-rtnl` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `request(cmd, flags?, payload?)` — sends a netlink request. The response is currently typed as `unknown`.
- `listener(callback, cmds, groups?)` — subscribes to netlink events. The event `msg` is currently typed as `unknown`.
- `error()` — returns the last error.

The module is low-level: commands and groups are raw numbers from the Linux netlink headers. The exported types `TNlAttrFlag` and `TNlAttrDataType` describe attribute flags and payload types.
