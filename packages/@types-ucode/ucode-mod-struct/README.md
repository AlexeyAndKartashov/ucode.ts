**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-struct/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-struct`

Type declarations for the `struct` module of ucode. It interprets byte strings as packed binary data.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-struct
```

**OpenWrt runtime:** `ucode`, `ucode-mod-struct`. The `ucode` interpreter must be
installed on the router to run ucode programs; install the module package too if it is
not already present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { pack, unpack } from 'struct'

const buffer = pack('bhl', -13, 1234, 444555666)
const values = unpack('bhl', buffer ?? '')
```

The module is provided at runtime by the `ucode-mod-struct` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `pack(format, ...values)` — packs values according to the format string.
- `unpack(format, input, offset?)` — reads values from a byte string.
- `create(format)`, `_new(format)` — create a reusable struct handle (`IStructFormat`).
- `buffer(initialData?)` — creates a growable struct buffer (`IStructBuffer`).
