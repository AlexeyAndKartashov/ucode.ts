[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/pkg/README.md) | **Russian**

# @aak-utils/pkg

Утилиты Node.js для поиска и чтения файла `package.json` вызывающего проекта. Они полезны инструментам, запускаемым из зависимости, которым нужны метаданные проекта-потребителя.

```sh
npm i @aak-utils/pkg
```

```ts
import { findHostPackageJson, resolveHostPackageJson } from '@aak-utils/pkg'

const packageJsonPath = await findHostPackageJson()
const hostPackage = await resolveHostPackageJson()
```

Для обеих функций есть синхронные варианты. `findHostPackageJson` возвращает путь или `null`; `resolveHostPackageJson` — разобранные данные пакета либо `null`.
