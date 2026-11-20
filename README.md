# ucode-ts

An unofficial collection of TypeScript tooling, type declarations, and libraries for [ucode](https://ucode.mein.io/) and OpenWrt. This project is not affiliated with the OpenWrt project.

The monorepo contains independently versioned workspace packages:

- `packages/@types-ucode/` — declarations for ucode and its runtime modules.
- `packages/@types-ubus/` — declarations for ubus objects and methods.
- `packages/@types-owrt/` — shared OpenWrt API and libubox declarations.
- `packages/ucode/` — libraries that run in the ucode runtime.
- `packages/@ucode-ts/` — ucode-oriented TypeScript configuration, transforms, and Rolldown helpers.
- `packages/@aak-core/` and `packages/@aak-utils/` — shared Node.js tooling, configuration, and utility packages.

Each package directory contains its own README with package-specific setup, exports, and usage examples. Declaration packages are for type checking only; they do not install or implement the corresponding OpenWrt runtime APIs.

## TypeScript projects targeting ucode

Install the ucode TypeScript preset and the declarations for the runtime modules your program uses:

```sh
pnpm add -D typescript @ucode-ts/tsconfig @types-ucode/ucode
```

For a program, extend `@ucode-ts/tsconfig/program.json`; for a library, extend `@ucode-ts/tsconfig/lib.json`. Add the relevant `@types-ucode/*`, `@types-ubus/*`, or `@types-owrt/*` packages to the project as needed. These presets target the ucode environment, whose globals and modules differ from Node.js and browsers.

## Development

The workspace uses pnpm and Turborepo. With the repository's supported Node.js and pnpm versions installed, run checks and builds from the repository root:

```sh
pnpm check
pnpm build
```
