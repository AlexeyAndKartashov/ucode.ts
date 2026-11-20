# @ucode-ts/tsconfig

This package is part of the [ucode-ts ecosystem](https://github.com/alexeyandkartashov/ucode-ts#readme).

TypeScript configuration presets for projects that target the ucode runtime.
The package provides separate base and top-level configs for ucode programs,
libraries, and their declaration files.

Install TypeScript and this package as development dependencies:

```sh
pnpm add -D @ucode-ts/tsconfig typescript
```

Extend `@ucode-ts/tsconfig/program.json` for a program or
`@ucode-ts/tsconfig/lib.json` for a library. The presets set ucode-specific
compiler options and source/output locations; they are not Node.js or browser
configurations.
