**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-utils/is-ignored/README.ru.md)

# @aak-utils/is-ignored

Node.js helpers for evaluating `.gitignore`-style patterns against file paths.
Ignore files and inline patterns are supported; later inline rules can
re-include paths excluded by an ignore file.

```sh
npm i @aak-utils/is-ignored
```

```ts
import { createIsIgnored } from '@aak-utils/is-ignored'

const isIgnored = await createIsIgnored({
  files: ['.gitignore'],
  patterns: ['dist/**'],
})

if (!isIgnored('dist/index.js')) {
  // Keep the path
}
```

The package also exports `createIsIgnoredFn`, `readIgnoreFile`, and the
`IgnoreRule` and `IsIgnoredFn` types.
