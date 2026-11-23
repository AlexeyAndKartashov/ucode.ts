**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-bpf/README.ru.md)

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

> **STUB: the declarations for this module are not implemented yet.** Only the
> module itself is declared, so its API is not typed.

# `@types-ucode/ucode-mod-bpf`

Type declarations for the `bpf` module. The plugin loads eBPF modules and pinned maps or programs and can attach programs as TC classifiers.

This package is for **type checking only** and contains no runtime code.

```sh
npm i -D @types-ucode/ucode-mod-bpf
```

**OpenWrt runtime:** `ucode`, `ucode-mod-bpf`. The `ucode` interpreter must be installed
on the router to run ucode programs; install the module package too if it is not already
present.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The module is provided at runtime by the `ucode-mod-bpf` package on OpenWrt.

## How to use

See the main [README.md](https://github.com/alexeyandkartashov/ucode-ts#readme)
for how to configure TypeScript to use the declaration packages.
