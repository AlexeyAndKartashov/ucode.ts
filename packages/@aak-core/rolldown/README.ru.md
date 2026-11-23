[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-core/rolldown/README.md) | **Russian**

# @aak-core/rolldown

Повторно используемые хэлперы конфигурации Rolldown для пакетов Node.js и приложений командной строки.

```sh
npm i -D @aak-core/rolldown rolldown
```

```ts
import { defineConfigNodePkg } from '@aak-core/rolldown'

export default defineConfigNodePkg({ input: 'src/index.ts', dts: true })
```

`defineConfigNodePkg` задаёт параметры по умолчанию для платформы Node.js, каталог сборки `dist`, карты исходного кода и, при необходимости, плагины для генерации объявлений типов и анализа пакета. `defineConfigCliApp` расширяет эту конфигурацию точкой входа CLI (по умолчанию `src/cli.ts`) и необязательным шебангом Node.js. Обе функции принимают один объект конфигурации или массив конфигураций.

## Сборка

Поместите полную конфигурацию Rolldown в файл `rolldown.config.ts` в корне проекта. Например, приведённый выше пример должен находиться именно в этом файле. Добавьте в `package.json` проекта скрипты для обычной сборки и сборки в watch-режиме:

```json
{
  "scripts": {
    "build": "rolldown -c rolldown.config.ts",
    "build:watch": "rolldown -c rolldown.config.ts -w"
  }
}
```

Запускайте их из корня проекта командой `npm run build` или `npm run build:watch` (либо `npm run build -- -w`); вместо npm можно использовать `pnpm run`. Скрипт watch-режима не завершает работу и повторяет сборку при изменении отслеживаемых файлов.
