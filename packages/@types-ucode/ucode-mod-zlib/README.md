**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-zlib/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-zlib`

Type declarations for the `zlib` module of ucode. It compresses and decompresses Zlib and gzip data in one call or as a stream.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-zlib
```

**OpenWrt runtime:** `ucode`, `ucode-mod-zlib`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { deflate, inflate } from 'zlib'

const compressed = deflate('hello', true)
const restored = inflate(compressed ?? '')
```

The module is provided at runtime by the `ucode-mod-zlib` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `deflate(input, gzip?, level?)` — compresses a string or a readable resource.
- `inflate(input)` — decompresses Zlib or gzip data.
- `deflater(gzip?, level?)` — creates a stream handle (`IZlibDeflate`).
- `inflater()` — creates a stream handle (`IZlibInflate`).

Compression levels: `Z_NO_COMPRESSION`, `Z_BEST_SPEED`, `Z_BEST_COMPRESSION`, `Z_DEFAULT_COMPRESSION`. Flush modes: `Z_NO_FLUSH`, `Z_PARTIAL_FLUSH`, `Z_SYNC_FLUSH`, `Z_FULL_FLUSH`, `Z_FINISH`.
