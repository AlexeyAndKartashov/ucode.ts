This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) project.

# @types-ucode/ucode-mod-digest

Type declarations for the `digest` module of ucode. It calculates message digests for strings and files.

This package is for **type checking only** and contains no runtime code.

```sh
pnpm add -D @types-ucode/ucode-mod-digest
```

```ts
import { sha256, sha256_file } from 'digest'

const fromString = sha256('hello')
const fromFile = sha256_file('/etc/hostname')
```

The module is provided at runtime by the `ucode-mod-digest` package on OpenWrt.

## Configuration

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- String helpers: `md5`, `md2`, `md4`, `sha1`, `sha256`, `sha384`, `sha512`.
- File helpers: `md5_file`, `md2_file`, `md4_file`, `sha1_file`, `sha256_file`, `sha384_file`, `sha512_file`.

Each function returns the digest as a hexadecimal string, or a nullish value on failure.
