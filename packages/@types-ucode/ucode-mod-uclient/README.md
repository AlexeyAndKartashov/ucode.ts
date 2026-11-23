**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-uclient/README.ru.md)

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-uclient`

Type declarations for the `uclient` module of ucode. It provides HTTP client bindings built on OpenWrt's uclient library.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-uclient
```

**OpenWrt runtime:** `ucode`, `ucode-mod-uclient`. The `ucode` interpreter must be
installed on the router to run ucode programs; install the module package too if it is
not already present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { create } from 'uclient'

const client = create('https://example.com/', null, {
  data_read() {},
  get_post_data() {
    return ''
  },
  data_eof() {},
  header_done() {},
  error(code) {
    warn(sprintf('request failed: %d', code))
  },
})

client.request('GET', null)
```

The module is provided at runtime by the `ucode-mod-uclient` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `create(url, auth, callbacks)` — creates a client.
- `_new(url, auth, callbacks)` — the same constructor under the ucode `new` alias.

Callbacks: `data_read`, `get_post_data`, `data_eof`, `header_done`, `error`.

The returned `IUclient` provides `free`, `ssl_init`, `set_url`, `set_proxy_url`, `set_timeout`, `get_headers`, `connect`, `disconnect`, `request`, `redirect`, `status`, and `read`.
