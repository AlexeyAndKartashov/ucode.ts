This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

# `@types-ucode/ucode-mod-uloop`

Type declarations for the `uloop` module of ucode. It integrates with the OpenWrt [uloop](https://github.com/openwrt/libubox/blob/master/uloop.h) event loop.

This package is for **type checking only** and contains no runtime code.

```sh
pnpm add -D @types-ucode/ucode-mod-uloop
```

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

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme)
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
