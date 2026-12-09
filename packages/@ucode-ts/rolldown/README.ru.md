[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/rolldown/README.md) | **Russian**

# @ucode-ts/rolldown

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Хэлперы конфигурации Rolldown для Node.js, предназначенные для сборки программ и библиотек ucode из исходников TypeScript. Выберите хэлпер в соответствии с нужным артефактом:

| Хэлпер                           | Исходник                         | Результат                            | Назначение                                      |
| -------------------------------- | -------------------------------- | ------------------------------------ | ----------------------------------------------- |
| `defineConfigUcodeApp`           | ESM                              | ESM, с `ucode`-шебангом и `chmod +x` | Исполняемая программа ucode                     |
| `defineConfigUcodeAppRequirable` | ESM, только `export default`     | CommonJS                             | Программа/модуль, загружаемый через `require()` |
| `defineConfigUcodeLibModule`     | ESM                              | ESM                                  | Импортируемая библиотека ucode                  |
| `defineConfigUcodeLibRequirable` | ESM, только именованные `export` | CommonJS                             | Библиотека, загружаемая через `require()`       |

Хэлперы для библиотек собирают только код рантайма: они не генерируют декларации TypeScript или UCM.

Все четыре хэлпера используют `defineConfigUcode` для общих настроек сборки ucode.

```sh
npm i -D @ucode-ts/rolldown rolldown
```

```ts
import { defineConfigUcodeLibModule } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibModule({ input: 'src/index.ts' })
```

## Запуск сборки

Поместите полную конфигурацию Rolldown в `rolldown.config.ts` в корне проекта. Приведённые ниже примеры — содержимое этого файла. Добавьте в `package.json` скрипты для обычной сборки и watch-режима:

```json
{
  "scripts": {
    "build": "rolldown -c rolldown.config.ts",
    "build:watch": "rolldown -c rolldown.config.ts -w"
  }
}
```

Из корня проекта запускайте `npm run build` или `npm run build:watch` (либо `npm run build -- -w`); также можно использовать `pnpm run`. В watch-режиме процесс остаётся запущенным и пересобирает проект при изменении файлов.

## Хэлперы конфигурации

### `defineConfigUcode`

Низкоуровневая основа для остальных четырёх хэлперов. Принимает стандартные `RolldownOptions` и параметры ucode; её также можно использовать напрямую, если нужно самостоятельно настроить формат выходных файлов или набор плагинов.

```ts
import { defineConfigUcode } from '@ucode-ts/rolldown'

export default defineConfigUcode({
  input: 'src/main.ts',
  output: { format: 'esm', dir: 'dist' },
})
```

Функция включает поиск конфигурации TypeScript, обрабатывает файлы `.uc` и `.ucode` как входные JavaScript-файлы и настраивает сборку для ucode. По умолчанию используется каталог `dist`, минификация `dce-only` и отключены карты исходного кода. Также по умолчанию подключается преобразование [`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/README.ru.md). При tree-shaking известные ambient-модули ucode считаются не имеющими побочных эффектов.

Основные параметры:

- `js2uc` — параметры преобразования [`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/README.ru.md).
- `analyzer` — включает анализатор бандла или передаёт ему параметры.

Хэлпер принимает одну конфигурацию Rolldown или массив конфигураций и возвращает соответствующую форму.

### `defineConfigUcodeApp`

Собирает исполняемую программу ucode в формате ESM, не генерируя объявления типов. По умолчанию добавляет шебанг `#!/usr/bin/env ucode` и делает файл исполняемым (`chmod +x`). Чтобы отключить шебанг, передайте `shebang: false`; также можно передать параметры плагина шебанга.

```ts
import { defineConfigUcodeApp } from '@ucode-ts/rolldown'

export default defineConfigUcodeApp({ input: 'src/main.ts' })
```

Если указать несколько входных файлов в одной конфигурации, например `input: ['./src/entry1.uc.ts', './src/entry2.uc.ts']`, обе точки входа будут собраны как одно приложение; общий для них код Rolldown может вынести в общий чанк. Чтобы собрать несколько независимых программ или модулей, экспортируйте массив отдельных конфигураций. Каждый хэлпер возвращает одну конфигурацию для одного объекта параметров или массив конфигураций, если передан массив параметров:

```ts
import { defineConfigUcodeApp, defineConfigUcodeLibRequirable } from '@ucode-ts/rolldown'

export default [
  defineConfigUcodeApp({ input: './src/entry1.uc.ts' }),
  defineConfigUcodeApp({ input: './src/entry2.uc.ts' }),
  defineConfigUcodeLibRequirable({ input: './src/module.uc.ts' }),
]
```

### `defineConfigUcodeAppRequirable`

Собирает артефакт ucode в формате CommonJS без объявлений типов и шебанга программы. Используйте его, если результат будет загружаться через `require()` ucode, а не запускаться как отдельная программа.

```ts
import { defineConfigUcodeAppRequirable } from '@ucode-ts/rolldown'

export default defineConfigUcodeAppRequirable({ input: 'src/main.ts' })
```

### `defineConfigUcodeLibModule`

Собирает импортируемую библиотеку ucode в ESM. Создаётся только рантайм-бандл; если пакету также нужны объявления TypeScript или UCM, настройте их генерацию отдельным шагом.

```ts
import { defineConfigUcodeLibModule } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibModule({
  input: 'src/index.ts',
})
```

### `defineConfigUcodeLibRequirable`

Собирает библиотеку ucode CommonJS, которую можно загрузить через `require()`. Генерируется только рантайм-бандл; функция возвращает одну конфигурацию Rolldown или массив конфигураций, если передан массив параметров.

```ts
import { defineConfigUcodeLibRequirable } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibRequirable({ input: 'src/index.ts' })
```

Все четыре хэлпера принимают один объект параметров или массив и возвращают соответствующую форму конфигурации.

## Загрузка модулей ucode

Схема, поясняющая работу модулей в ucode:

![Схема загрузки модулей ucode](https://raw.githubusercontent.com/alexeyandkartashov/ucode.ts/master/packages/@ucode-ts/rolldown/assets/ucode-modules.drawio.png)
