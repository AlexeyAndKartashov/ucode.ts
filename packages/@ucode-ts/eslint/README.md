**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/eslint/README.ru.md)

# @ucode-ts/eslint

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

An ESLint flat config for TypeScript compiled to OpenWrt ucode. It extends
`@aak-core/eslint` and checks for JavaScript syntax and APIs outside the ucode
subset used by this toolchain: runtime `typeof`, `instanceof`, classes,
accessors, async functions and `await`, generators, `using`, labels, and
well-known symbols such as `Symbol.iterator`.

The `ucode-ts/no-unsupported-regexp-syntax` rule checks statically known
regular expressions for common constructs outside ucode's ERE-based engine,
including lookarounds, non-capturing and named groups, inline modifiers, and
lazy or possessive quantifiers. It also checks statically known string and
template-literal arguments to `regexp()`. Dynamic patterns cannot be checked.
Where possible, the diagnostic suggests an alternative, such as using a
capturing group in place of a non-capturing group. This is a targeted check for
known incompatibilities, not a complete ERE parser.

Type-only queries such as `typeof value` in a type annotation, `.d.ts` files,
ordinary `get()` and `set()` methods, and calls to a project-provided `Symbol()`
are not subject to those restrictions. The config also allows the
`import fs = require('fs')` form used for ucode modules and `self` as an alias
for `this`. ESLint does not replace type checking: the project's ucode
`tsconfig` determines the available globals and modules.

```sh
npm i -D @ucode-ts/eslint eslint typescript
```

For a ucode-only project, put this in `eslint.config.ts`:

```ts
import config from '@ucode-ts/eslint'

export default config
```

On Node.js 24, run `pnpm exec eslint --flag unstable_native_nodejs_ts_config .`
to load the TypeScript config natively.

If a project also has Node.js tooling, use the shared config everywhere and
apply the compatibility rules only to the files that run in ucode. Install
`@aak-core/eslint` as a direct dev dependency as well:

```ts
import base from '@aak-core/eslint'
import { compatibility } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(base, {
  files: ['src/**/*.ts'], // Adjust to match all ucode sources.
  extends: [compatibility],
})
```
