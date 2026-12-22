**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-core/eslint/README.ru.md)

# @aak-core/eslint

An ESLint flat config for JavaScript and TypeScript. It uses the recommended
ESLint and typescript-eslint rules and disables rules that conflict with
Prettier. It does not run Prettier or require a TypeScript project to lint.

```sh
npm i -D @aak-core/eslint eslint typescript
```

In `eslint.config.ts`:

```ts
import config from '@aak-core/eslint'

export default config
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
