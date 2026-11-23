**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-digest/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-digest`

Type declarations for the `digest` module of ucode. It calculates message digests for strings and files.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-digest
```

**OpenWrt runtime:** `ucode`, `ucode-mod-digest`. The `ucode` interpreter must be
installed on the router to run ucode programs; install the module package too if it is
not already present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { sha256, sha256_file } from 'digest'

const fromString = sha256('hello')
const fromFile = sha256_file('/etc/hostname')
```

The module is provided at runtime by the `ucode-mod-digest` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- String helpers: `md5`, `md2`, `md4`, `sha1`, `sha256`, `sha384`, `sha512`.
- File helpers: `md5_file`, `md2_file`, `md4_file`, `sha1_file`, `sha256_file`, `sha384_file`, `sha512_file`.

Each function returns the digest as a hexadecimal string, or a nullish value on failure.
