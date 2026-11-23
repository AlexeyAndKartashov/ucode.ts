[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/rolldown-find-config/README.md) | **Russian**

# rolldown-find-config

Находит файл конфигурации Rolldown в рабочем каталоге. Пакет распознаёт базовое имя `rolldown.config` и предоставляет асинхронный и синхронный способы поиска.

```sh
npm i rolldown-find-config
```

```ts
import { findConfig, findConfigSync } from 'rolldown-find-config'

const configPath = await findConfig({ cwd: process.cwd() })
```

Пакет также экспортирует `findConfigFileName` для поиска имени конфигурации среди имеющихся файлов и `DEFAULT_CONFIG_BASENAME` — базовое имя конфигурации по умолчанию.
