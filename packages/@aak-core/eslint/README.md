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

On Node.js 24, run `pnpm exec eslint --flag unstable_native_nodejs_ts_config .`
to load the TypeScript config natively. Explicit `any` is a warning; unused
parameters whose names start with `_` are allowed. Configure your runtime
globals separately if you lint JavaScript that uses Node.js or browser APIs.
