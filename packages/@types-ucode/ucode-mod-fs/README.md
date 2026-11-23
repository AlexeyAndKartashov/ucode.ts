**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-fs/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-fs`

Type declarations for the `fs` module of ucode. It provides file, directory, and process handles, filesystem metadata, and path and file operations.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-fs
```

**OpenWrt runtime:** `ucode`, `ucode-mod-fs`. The `ucode` interpreter must be installed on
the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { open, readfile } from 'fs'

const content = readfile('/etc/hostname')
const file = open('/tmp/example.txt', 'w')
file?.write('hello')
file?.close()
```

The module is provided at runtime by the `ucode-mod-fs` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### Handles

`stdin`, `stdout`, `stderr`, `popen`, `open`, `fdopen`, `opendir`.

- `IFsFile` — `read`, `write`, `seek`, `tell`, `truncate`, `flush`, `lock`, `ioctl`, `fileno`, `isatty`, `close`.
- `IFsDir` — `read`, `tell`, `seek`, `close`.
- `IFsProc` — stream operations for a process started with `popen`: `read`, `write`, `flush`, `fileno`, `close`.

### Metadata

`stat`, `lstat`, `statvfs`, `readlink`, `realpath`, `access`, `readfile`, `writefile`, `dirname`, `basename`, `lsdir`, `glob`.

### Operations

`mkdir`, `rmdir`, `symlink`, `unlink`, `rename`, `chmod`, `chown`, `getcwd`, `chdir`, `mkdtemp`, `mkstemp`, `pipe`, `dup2`.

`error()` returns the last error. The `IOC_DIR_*` constants select the direction for `ioctl()`.
