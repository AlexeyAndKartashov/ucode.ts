[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/is-ignored/README.md) | **Russian**

# @aak-utils/is-ignored

Утилиты Node.js для проверки путей по шаблонам в формате `.gitignore`. Поддерживаются файлы исключений и шаблоны, переданные непосредственно в коде; более поздние встроенные правила могут снова разрешить путь, исключённый файлом.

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

Пакет также экспортирует `createIsIgnoredFn`, `readIgnoreFile` и типы `IgnoreRule` и `IsIgnoredFn`.
