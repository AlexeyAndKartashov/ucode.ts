[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/tsc-clean/README.md) | **Russian**

**Это приватный неопубликованный пакет.**

# tsc-clean

Удаляет артефакты сборки TypeScript, описанные в проекте `tsconfig`, включая файлы build-info и выходные файлы. Пакет предоставляет API для Node.js и CLI-команду `tsc-clean`.

```sh
npm i -D tsc-clean typescript
pnpm exec tsc-clean
```

```ts
import { tscClean } from 'tsc-clean'

await tscClean('tsconfig.json')
```

Пакет также экспортирует `tscCleanIterable` и функции для сбора артефактов по ссылкам на проекты. Команда удаляет сгенерированные файлы, поэтому перед запуском проверьте выбранный `tsconfig`.
