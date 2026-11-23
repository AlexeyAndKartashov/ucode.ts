**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/liblucihttp-ucode/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/liblucihttp-ucode`

Type declarations for the `lucihttp` module of the [ucode](https://ucode.mein.io/) runtime. The module parses `multipart/form-data` and `application/x-www-form-urlencoded` bodies and encodes or decodes URL data.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/liblucihttp-ucode
```

**OpenWrt runtime:** `ucode`, `liblucihttp-ucode`. The `ucode` interpreter must be
installed on the router to run ucode programs; install the module package too if it is
not already present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { urldecode, urlencode } from 'lucihttp'

const encoded = urlencode('hello world')
const decoded = urldecode(encoded ?? '')
```

The module is provided at runtime by the `liblucihttp-ucode` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### Parsers

- `multipart_parser(boundary, cb?, limit?)` — parses a multipart body in chunks. The callback receives the event type, the current buffer, and its length.
- `urlencoded_parser(cb?, limit?)` — parses a URL-encoded body in chunks.

Both return a parser handle with a `parse(buffer?)` method, or a nullish value on failure.

### Encoding

- `urlencode(input, flags?)` — flags: `ENCODE_FULL`, `ENCODE_IF_NEEDED`, `ENCODE_SPACE_PLUS`.
- `urldecode(input, flags?)` — flags: `DECODE_STRICT`, `DECODE_IF_NEEDED`, `DECODE_KEEP_PLUS`, `DECODE_PLUS`.

### Headers

`header_attribute(input, attr?)` extracts a named attribute from an HTTP header value and decodes it.
