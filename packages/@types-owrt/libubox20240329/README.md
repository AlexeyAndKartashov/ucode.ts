**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-owrt/libubox20240329/README.ru.md)

# `@types-owrt/libubox20240329`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for selected [libubox](https://git.openwrt.org/project/libubox/)
APIs used by OpenWrt, including the `json_script` format. This package is for
**type checking only** and contains no runtime implementation.

```sh
npm i -D @types-owrt/libubox20240329
```

**OpenWrt runtime:** The declarations describe libubox APIs. Install the matching
`libubox` runtime package for your firmware; OpenWrt binary package names may include an
ABI version suffix. If the program runs in ucode, the `ucode` interpreter must also be
installed.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Use it alongside the OpenWrt declarations in the TypeScript project that checks
your firmware-side code:

```ts
import type { TJsonScript } from '@types-owrt/libubox20240329/json-script'
```

## Exports

- `@types-owrt/libubox20240329` — declarations from `index.d.ts`.
- `@types-owrt/libubox20240329/json-script` — types for libubox JSON scripts.

The declarations are based on upstream libubox APIs and examples; they do not
install or bundle libubox.
