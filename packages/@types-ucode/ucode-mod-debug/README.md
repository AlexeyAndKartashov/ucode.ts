**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-debug/README.ru.md)

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-debug`

Type declarations for the `debug` module of ucode. It provides memory dumps, stack traces, source positions, and inspection or modification of local and captured variables.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-debug
```

**OpenWrt runtime:** `ucode`, `ucode-mod-debug`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { sourcepos, traceback } from 'debug'

const pos = sourcepos()
const frames = traceback(3)
```

The module is provided at runtime by the `ucode-mod-debug` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode.ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

- `memdump(file)` — writes a memory dump report.
- `traceback(level?)` — captures the call stack as `IStackTraceEntry[]`.
- `sourcepos()` — returns the current source position.
- `getinfo(value)` — describes the type and shape of a value.
- `getlocal(level, variable)`, `setlocal(level, variable, value?)` — read or change a local variable in a stack frame.
- `getupval(target, variable)`, `setupval(target, variable, value)` — read or change a captured variable.
