This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/luci-base`

Type declarations for the base modules of [LuCI](https://github.com/openwrt/luci): `luci.core`, `luci.dispatcher`, `luci.http`, `luci.runtime`, `luci.sys`, `luci.version`, and `luci.zoneinfo`.

This package is for **type checking only** and contains no runtime code.

```sh
pnpm add -D @types-ucode/luci-base
```

```ts
import { translate } from 'luci.core'
import { urlencode } from 'luci.http'
import { revision } from 'luci.version'
```

The module is provided at runtime by the `luci-base` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `luci.core` — translations (`load_catalog`, `close_catalog`, `change_catalog`, `get_translations`, `translate`, `ntranslate`), `hash`, `getspnam`, `getpwnam`, `crypt`, `getuid`, `setuid`, `getgid`, `setgid`, `kill`, `uname`, `sysinfo`, `statvfs`.
- `luci.dispatcher` — default export `dispatcher(http, path)`.
- `luci.http` — body parsing (`parse_message_body`, `mimedecode_message_body`, `urldecode_message_body`), query-string helpers (`urlencode`, `urldecode`, `urlencode_params`, `urldecode_params`, `build_querystring`), the `TLuciHttp` request type, and `HTTP_MAX_CONTENT`.
- `luci.runtime` — the LuCI runtime context as a default export.
- `luci.sys` — `process_list`, `conntrack_list`, `init_list`, `init_index`, `init_enabled`, `init_action`.
- `luci.version` — `revision` and `branch`.
- `luci.zoneinfo` — the timezone table as a default export.
