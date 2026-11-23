[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/rolldown-clean-dir/README.md) | **Russian**

# rolldown-clean-dir

Удаляет сгенерированные файлы и каталоги, указанные в конфигурации Rolldown. Пакет предоставляет API для Node.js и команду `rolldown-clean-dir`.

```sh
npm i -D rolldown-clean-dir rolldown
pnpm exec rolldown-clean-dir
```

Передайте API путь к конфигурации, чтобы очистить указанные в ней каталоги сборки:

```ts
import { rolldownCleanDir } from 'rolldown-clean-dir'

await rolldownCleanDir('rolldown.config.ts')
```

API также экспортирует асинхронный итератор и функции для определения выходных файлов конфигурации. Перед запуском очистки проверьте цели в конфигурации Rolldown: команда удаляет сгенерированные файлы и каталоги.
