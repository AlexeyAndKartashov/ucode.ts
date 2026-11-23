**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-uloop/README.ru.md)

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-uloop`

Type declarations for the `uloop` module of ucode. It integrates with the OpenWrt [uloop](https://github.com/openwrt/libubox/blob/master/uloop.h) event loop.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-uloop
```

**OpenWrt runtime:** `ucode`, `ucode-mod-uloop`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { end, init, run, timer } from 'uloop'

init()
timer(1000, () => {
  print('tick\n')
  end()
})
run()
```

The module is provided at runtime by the `ucode-mod-uloop` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.

## API

### Loop control

`init()`, `run(timeout?)`, `running()`, `cancelling()`, `end()`, `done()`.

### Event sources

- `timer(timeout, callback)` — one-shot timer (`ILoopTimer`).
- `interval(timeout, callback)` — repeating timer (`ILoopInterval`).
- `handle(fd, events, callback)` — file descriptor watcher (`ILoopHandle`).
- `process(...)` — child process (`ILoopProcess`, `ILoopPipe`).
- `task(...)` — background task (`ILoopTask`).
- `signal(signo, handler)` — signal handler (`ILoopSignal`).

`guard(handler?)` gets or sets the exception handler; `error()` returns the last error.

Flags: `ULOOP_READ`, `ULOOP_WRITE`, `ULOOP_EDGE_TRIGGER`, `ULOOP_BLOCKING`.
