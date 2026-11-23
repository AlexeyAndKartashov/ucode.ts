**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-core/tsconfig/README.ru.md)

# @aak-core/tsconfig

Shared TypeScript configuration presets for Node.js projects. The presets cover
Node.js applications, packages that emit JavaScript and declarations,
declaration-only packages, tooling files, and common type-checking rules.
They configure TypeScript; they do not run a build or install Node.js types.

## Install

```sh
npm i -D @aak-core/tsconfig typescript
```

The presets are JSON files and can be extended directly from your project's
`tsconfig.json`. Use the public `@aak-core/tsconfig/...` paths below. The
workspace also has a private `tsconfig.node` convenience package which combines
these presets, but it is not published for use outside the monorepo.

## Choose a preset

### Node.js application or script

For TypeScript source that runs directly in Node.js 24 (for example, with
Node's type stripping), use `node/node24.json` or `node/node26.json`. This preset includes Node.js 24
compiler settings and the shared Node.js base; it does not emit files by
default.

```json
{
  "extends": "@aak-core/tsconfig/node/node26.json",
  "include": ["src"]
}
```

### Node.js package that emits JavaScript and declarations

Use `node/pkg.json` for a package with source in `src/` and build output in
`dist/`. It enables JavaScript and declaration output, includes `src/`, and
excludes common test, mock, and helper paths. Add the Node.js version preset if
you also need its Node-specific options:

```json
{
  "extends": ["@aak-core/tsconfig/node/node26.json", "@aak-core/tsconfig/node/pkg.json"]
}
```

### Other package targets

- `node/pkg-dts.json` extends `pkg.json` and emits declarations only into
  `dts/`.
- `node/pkg.spec.json` includes only test/spec, mock, and helper files under
  `src/`; it is useful as a separate test type-checking project.
- `node/pkg-dts.spec.json` combines the spec file selection with declaration
  output into `dts/`.
- `node/tooling.json` is for TypeScript tooling files at the project root and
  in `tools/` or `scripts/` (for example, build and lint configuration files).
- `node/@types.json` is for packages that provide declaration files.

The package presets use `${configDir}` so their `src/`, `dist/`, and `dts/`
paths are relative to the consumer's `tsconfig.json`.

## Add shared checks

The `check/types.json` preset enables stricter type-checking options, while
`check/linting.json` enables compiler checks for unused or unreachable code.
They can be combined with a target preset using TypeScript's array form for
`extends`:

```json
{
  "extends": ["@aak-core/tsconfig/node/node26.json", "@aak-core/tsconfig/check/types.json", "@aak-core/tsconfig/check/linting.json"],
  "include": ["src"]
}
```

For a package, replace `node/node26.json` with the relevant package preset (or
include both, as in the package example above). Your normal build or check
script still needs to invoke TypeScript or another compiler/bundler.
