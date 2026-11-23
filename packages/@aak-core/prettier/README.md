**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-core/prettier/README.ru.md)

# @aak-core/prettier

Shared Prettier configuration for the ucode-ts workspace. It exports a default
configuration with single quotes, no semicolons, shell formatting, and import
sorting.

```sh
npm i -D @aak-core/prettier prettier
```

Use it from a Prettier configuration file:

```ts
export { default } from '@aak-core/prettier'
```

The package provides configuration and related option types; it does not run
Prettier for you. The package supplies its configured plugins, while Prettier
is a peer dependency that your project must install.
