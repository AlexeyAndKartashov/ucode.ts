**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/eslint/README.ru.md)

# @ucode-ts/eslint

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

An ESLint flat config for TypeScript compiled to OpenWrt ucode. Its configs
include the recommended ESLint and TypeScript rules and report JavaScript syntax
and APIs unsupported by ucode, including runtime `typeof`, `instanceof`,
classes, accessors, async functions and `await`, generators, `using`, labels,
and well-known symbols such as `Symbol.iterator`. They also disallow implicit
references to `undefined` and `arguments`.

The `ucode-ts/no-unsupported-regexp-syntax` rule checks statically known regular
expressions for common constructs unsupported by ucode's ERE-based engine. It
detects lookarounds, non-capturing and named groups, inline modifiers, lazy or
possessive quantifiers, and unsupported escapes. It checks regex literals and
statically known string or template-literal arguments to `regexp()`; dynamic
patterns cannot be checked. Where possible, diagnostics suggest an alternative,
such as a capturing group in place of a non-capturing group. This is a targeted
check for known incompatibilities, not a complete ERE parser.

Type-only queries such as `typeof value` in a type annotation, ordinary `get()`
and `set()` methods, and calls to a project-provided `Symbol()` are not subject
to those restrictions. The config also allows the
`import fs = require('fs')` form used for ucode modules and `self`/`_self` as
aliases for `this`. ESLint does not replace type checking: the project's ucode
`tsconfig` determines the available globals and modules.

```sh
npm i -D @ucode-ts/eslint eslint typescript
```

## Configs

The default export is for ucode files under `ts/` and ignores `dist/`. Use it
directly when that layout fits your project:

```ts
import ucode from '@ucode-ts/eslint'

export default ucode
```

The package also exports three config arrays:

- `base` — all ucode compatibility and recommended TypeScript rules, without a
  file selector. Use this to choose which files receive the rules.
- `lib` — the same rules selected for `src/**/*.{ts,cts,mts,tsx}`, for libraries whose source lives in `src/`.
- The default export — the same rules selected for `ts/**/*.{ts,cts,mts,tsx}`.

For example, for a library, spread `lib` into the flat config and set
`tsconfigRootDir` to the package directory:

```ts
import { lib } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(...lib, {
  languageOptions: {
    parserOptions: {
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

If a project also has Node.js tooling, use `@aak-core/eslint` for that code and
apply `base` only to files that run in ucode. Install `@aak-core/eslint` as a
direct dev dependency:

```ts
import core from '@aak-core/eslint'
import { base } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  {
    extends: core,
    files: ['**/*.ts'],
    ignores: ['src/**/*.ts'], // Exclude ucode sources from the Node.js rules.
  },
  {
    extends: base,
    files: ['src/**/*.ts'], // Adjust to match all ucode sources.
  },
)
```

This package requires Node.js 24.16 or newer. On Node.js 24.16 or newer, run
`pnpm exec eslint --flag unstable_native_nodejs_ts_config .` to load the
TypeScript config natively. This also works on newer Node.js releases, including
Node.js 26.

If an editor integration (for example, the ESLint extension for
VS Code) reports that `jiti` is required to load `eslint.config.ts`, install
`jiti` as a dev dependency in the consuming project: `npm i -D jiti`. This
editor error is about how the extension loads the config, not a Node.js 24
requirement; the extension may not use the native TypeScript config-loading
flag used by the CLI.
