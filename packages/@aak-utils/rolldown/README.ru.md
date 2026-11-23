[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/rolldown/README.md) | **Russian**

# @aak-utils/rolldown

Утилиты для работы с результатами сборки Rolldown. `renameFileWithSourcemap` переименовывает созданный файл и синхронно обновляет связанный с ним файл карты исходного кода и метаданные карты.

```sh
npm i @aak-utils/rolldown rolldown
```

```ts
import { renameFileWithSourcemap } from '@aak-utils/rolldown'
```

Это утилита для инструментов сборки на Node.js, а не плагин Rolldown. В проекте Rolldown храните полную конфигурацию сборки в корневом файле `rolldown.config.ts`, а в `package.json` добавьте скрипты запуска сборки:

```json
{
  "scripts": {
    "build": "rolldown -c",
    "build:watch": "rolldown -c -w"
  }
}
```

Для однократной сборки выполните `npm run build`; для повторной сборки при изменениях отслеживаемых файлов — `npm run build:watch`. Запускайте скрипты из корня проекта.
