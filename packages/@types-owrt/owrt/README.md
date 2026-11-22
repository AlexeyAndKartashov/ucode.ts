# `@types-owrt/owrt`

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

Type declarations for shared OpenWrt and ucode-specific globals and types. This
package is for **type checking only**; it does not provide runtime code.

```sh
pnpm add -D @types-owrt/owrt
```

Add the package to the `types` list in the TypeScript configuration used for
your OpenWrt code:

```json
{
  "compilerOptions": {
    "types": ["@types-owrt/owrt"]
  }
}
```

The declarations include shared system metadata such as `ISystem` and types
used by other OpenWrt declaration packages. Packages that depend on these types
reference them automatically.

## Exports

- `@types-owrt/owrt` — global declarations.
- `@types-owrt/owrt/types` — reusable exported types.

This package describes OpenWrt APIs for TypeScript; it is not a Node.js or
browser runtime library.
