**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-owrt/owrt/README.ru.md)

# `@types-owrt/owrt`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for shared OpenWrt and ucode-specific globals and types. This
package is for **type checking only**; it does not provide runtime code.

```sh
npm i -D @types-owrt/owrt
```

**OpenWrt runtime:** These shared declarations do not correspond to one runtime package;
install the OpenWrt package that provides each API used by your program. If the program
runs in ucode, the `ucode` interpreter must also be installed.
See [installation instructions](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

The declarations include shared system metadata such as `ISystem` and types
used by other OpenWrt declaration packages. Packages that depend on these types
reference them automatically.

## Exports

- `@types-owrt/owrt` — global declarations.
- `@types-owrt/owrt/types` — reusable exported types.

This package describes OpenWrt APIs for TypeScript; it is not a Node.js or
browser runtime library.
