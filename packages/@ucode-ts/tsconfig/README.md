**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@ucode-ts/tsconfig/README.ru.md)

# @ucode-ts/tsconfig

This package is part of the [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start) section.

TypeScript configuration presets for projects targeting the ucode runtime.
Choose a preset for the kind of ucode artifact you are writing: a standalone
program, an importable library/module, or declaration files describing ucode
APIs. These are ucode-runtime settings, not Node.js or browser configurations.

## Install

```sh
npm i -D @ucode-ts/tsconfig typescript
```

The presets are JSON files, so extend the appropriate public
`@ucode-ts/tsconfig/...` path from your project's `tsconfig.json`. In the
workspace, the private `tsconfig.ucode` package provides convenience aliases
and combines shared checking rules; use the public presets directly in
projects outside the monorepo.

## Choose a preset

### Standalone program

Use `program.json` for an executable ucode application or script. It is
configured for type-checking without emitting JavaScript, with source files
under `src/`:

```json
{
  "extends": "@ucode-ts/tsconfig/program.json",
  "include": ["src"]
}
```

### Importable library or module

Use `lib.json` for code intended to be imported or loaded as a module. It
enables JavaScript and declaration output, with source under `src/` and output
under `dist/`:

```json
{
  "extends": "@ucode-ts/tsconfig/lib.json",
  "include": ["src"]
}
```

For ucode libraries, `@ucode-ts/rolldown` can bundle the runtime artifact and
generate declarations; the `tsconfig` preset supplies compiler settings and
does not itself run Rolldown.

### Declaration packages

Use `@types.json` for a project that contains declarations describing ucode
APIs. It includes declaration files at the project root and under `types/`,
sets up lookup paths for the workspace's `@types-ubus` and `@types-ucode`
collections, and does not emit output. When using the preset outside the
workspace, ensure the relevant type packages are installed and resolvable by
TypeScript.

## Shared checking options

The ucode presets set ucode-oriented compiler options and type roots rather
than pulling in Node.js or browser globals. You can add the common strict and
lint-related checks from `@aak-core/tsconfig` in an `extends` array:

```json
{
  "extends": ["@ucode-ts/tsconfig/program.json", "@aak-core/tsconfig/check/types.json", "@aak-core/tsconfig/check/linting.json"],
  "include": ["src"]
}
```

For a module, use `@ucode-ts/tsconfig/lib.json` as the first entry instead.
The presets configure TypeScript; run `tsc` for type-checking or declaration
output, and use your bundler/runtime build tooling to produce deployable ucode
artifacts.
