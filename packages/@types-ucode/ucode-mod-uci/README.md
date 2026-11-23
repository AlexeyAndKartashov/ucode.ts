**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-uci/README.ru.md)

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-uci`

Type declarations for the `uci` module of the [ucode](https://ucode.mein.io/)
runtime. The module wraps OpenWrt's [libuci](https://github.com/openwrt/uci)
and reads or changes UCI configuration files.

This package is for **type checking only** and contains no runtime code. It
describes the module as implemented by `ucode-mod-uci` on OpenWrt.

```sh
npm i -D @types-ucode/ucode-mod-uci
```

**OpenWrt runtime:** `ucode`, `ucode-mod-uci`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The declarations use `declare module 'uci'`, so importing the module is enough
for the types to apply:

```ts
import { cursor } from 'uci'

const ctx = cursor()
const hostname = ctx?.get_first('system', 'system', 'hostname')
```

The namespace import form is also supported:

```ts
import * as uci from 'uci'

const hostname = uci.cursor()?.get_first('system', 'system', 'hostname')
```

The module is provided at runtime by the `ucode-mod-uci` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### `error()`

Returns the description of the last error, or `null` when there is none.

### `cursor(config_dir?, delta_dir?, config2_dir?, flags?)`

Creates a UCI cursor, the context used to load, read, and modify configuration.
`config_dir` defaults to `/etc/config`, `delta_dir` to `/tmp/.uci`, and
`config2_dir` to `/var/run/uci`. May return `null` on error, for example when the
configuration directory is invalid.

The returned cursor (`IUciCursor`) provides:

- `load()`, `unload()`, `save()`, `commit()`, `revert()`
- `get()`, `get_all()`, `get_first()`
- `add()`, `set()`, `delete()`, `rename()`, `reorder()`
- `list_append()`, `list_remove()`
- `changes()`, `configs()`, `foreach()`
- `error()`

Every method carries JSDoc with its arguments, return value, and examples in the
declaration files.
