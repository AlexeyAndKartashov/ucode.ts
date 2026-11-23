[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@ucode-ts/rolldown/README.md) | **Russian**

# @ucode-ts/rolldown

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Хэлперы конфигурации Rolldown для сборки программ и библиотек ucode из исходников TypeScript. Выберите хэлпер в соответствии с нужным артефактом:

| Хэлпер                               | Результат                                          | Назначение                                      |
| ------------------------------------ | -------------------------------------------------- | ----------------------------------------------- |
| `defineConfigUcodeProgram`           | ESM, без объявлений, с шебангом ucode и `chmod +x` | Исполняемая программа ucode                     |
| `defineConfigUcodeProgramRequirable` | CommonJS, без объявлений                           | Программа/модуль, загружаемый через `require()` |
| `defineConfigUcodeLibModule`         | ESM и объявления типов                             | Импортируемая библиотека ucode                  |
| `defineConfigUcodeLibRequirable`     | Библиотека CommonJS и объявления типов             | Библиотека, загружаемая через `require()`       |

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

Функция включает поиск конфигурации TypeScript, обрабатывает файлы `.uc` и `.ucode` как входные JavaScript-файлы и настраивает сборку для ucode. По умолчанию используется каталог `dist`, минификация `dce-only` и отключены карты исходного кода. Также по умолчанию подключается преобразование [`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/js2uc/README.ru.md) и [удаление комментариев областей](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-strip-region-comments/README.ru.md). При tree-shaking известные ambient-модули ucode считаются не имеющими побочных эффектов.

Основные параметры:

- `js2uc` — параметры преобразования [`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/js2uc/README.ru.md).
- `stripRegionComments` — включает удаление комментариев (по умолчанию `true`) или задаёт фильтры `include`/`exclude`.
- `analyzer` — включает анализатор бандла или передаёт ему параметры.

Хэлпер принимает одну конфигурацию Rolldown или массив конфигураций и возвращает соответствующую форму.

### `defineConfigUcodeProgram`

Собирает исполняемую программу ucode в формате ESM, не генерируя объявления типов. По умолчанию добавляет шебанг `#!/usr/bin/env ucode` и делает файл исполняемым (`chmod +x`). Чтобы отключить шебанг, передайте `shebang: false`; также можно передать параметры плагина шебанга.

```ts
import { defineConfigUcodeProgram } from '@ucode-ts/rolldown'

export default defineConfigUcodeProgram({ input: 'src/main.ts' })
```

Если указать несколько входных файлов в одной конфигурации, например `input: ['./src/entry1.uc.ts', './src/entry2.uc.ts']`, обе точки входа будут собраны как одно приложение; общий для них код Rolldown может вынести в общий чанк. Чтобы собрать несколько независимых программ или модулей, экспортируйте массив отдельных конфигураций. `defineConfigUcodeLibRequirable` возвращает массив из двух конфигураций (для рантайма и объявлений), поэтому используйте spread-оператор, чтобы массив конфигурации оставался плоским:

```ts
import { defineConfigUcodeLibRequirable, defineConfigUcodeProgram } from '@ucode-ts/rolldown'

export default [
  defineConfigUcodeProgram({ input: './src/entry1.uc.ts' }),
  defineConfigUcodeProgram({ input: './src/entry2.uc.ts' }),
  ...defineConfigUcodeLibRequirable({ input: './src/module.uc.ts' }),
]
```

### `defineConfigUcodeProgramRequirable`

Собирает артефакт ucode в формате CommonJS без объявлений типов и шебанга программы. Используйте его, если результат будет загружаться через `require()` ucode, а не запускаться как отдельная программа.

```ts
import { defineConfigUcodeProgramRequirable } from '@ucode-ts/rolldown'

export default defineConfigUcodeProgramRequirable({ input: 'src/main.ts' })
```

### `defineConfigUcodeLibModule`

Собирает импортируемую библиотеку ucode в ESM и генерирует объявления TypeScript. Параметр `dts4ucm` дополнительно включает преобразование объявлений в формат UCM; по умолчанию оно выключено.

```ts
import { defineConfigUcodeLibModule } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibModule({
  input: 'src/index.ts',
  dts4ucm: true,
})
```

Параметр `dts` настраивает генерацию объявлений типов, а `dts4ucm` — необязательное преобразование в UCM.

### `defineConfigUcodeLibRequirable`

Собирает библиотеку ucode CommonJS, которую можно загрузить через `require()`, и генерирует её объявления. Функция возвращает **две конфигурации Rolldown**: одна создаёт CommonJS-бандл рантайма, другая — только файлы объявлений в ESM. Благодаря этому рантайм использует `require()`, а объявления остаются в формате, ожидаемом инструментами TypeScript.

```ts
import { defineConfigUcodeLibRequirable } from '@ucode-ts/rolldown'

export default defineConfigUcodeLibRequirable({ input: 'src/index.ts' })
```

Как и в `defineConfigUcodeLibModule`, параметр `dts4ucm` включает необязательное преобразование сгенерированных объявлений в файлы UCM.

`defineConfigUcode`, оба хэлпера для программ и `defineConfigUcodeLibModule` принимают одну конфигурацию или массив и возвращают результат соответствующей формы. `defineConfigUcodeLibRequirable` всегда возвращает массив, потому что создаёт отдельные конфигурации для рантайма и объявлений.

## Загрузка модулей ucode

Схема, поясняющая работу модулей в ucode:

![Схема загрузки модулей ucode](https://raw.githubusercontent.com/alexeyandkartashov/ucode-ts/master/packages/@ucode-ts/rolldown/assets/ucode-modules.drawio.png)
