**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-html/README.ru.md)

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-html`

Type declarations for the `html` module of ucode. It tokenizes HTML and encodes or decodes entities.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-html
```

**OpenWrt runtime:** `ucode`, `ucode-mod-html`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { TEXT, entitydecode, entityencode, tokenize } from 'html'

const text = entitydecode('&lt;p&gt;')
const html = entityencode('<p>')

tokenize('<p>Hello</p>', (type, value) => {
  if (type === TEXT) print(value)
})
```

The module is provided at runtime by the `ucode-mod-html` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### Token types

`TEXT`, `RAW`, `OPEN`, `ATTR`, `CLOSE`, `COMMENT`, `CDATA`, `PROCINST`, `EOF`.

### Functions

- `tokenize(input, callback)` — calls `callback(type, value)` for every token.
- `striptags(input)` — removes tags from a string.
- `entitydecode(input, loose?)` — decodes HTML entities.
- `entityencode(input, quote?)` — encodes HTML entities.
