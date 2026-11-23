[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/fs-search/README.md) | **Russian**

# @aak-utils/fs-search

Асинхронный поиск файлов в Node.js на основе `fast-glob`. Асинхронный генератор `search` принимает glob-шаблоны, шаблоны исключения или файлы исключений, рабочий каталог и ограничение параллелизма. Он выдаёт найденные пути, не переходя по символическим ссылкам, и удаляет дубликаты.

```sh
npm i @aak-utils/fs-search
```

```ts
import { search } from '@aak-utils/fs-search'

for await (const file of search({
  pattern: ['src/**/*.ts', '!src/generated/**'],
  cwd: process.cwd(),
})) {
  console.log(file)
}
```

Пакет также экспортирует типы `SearchOptions` и `FastGlobOptions`. Готовый интерфейс командной строки см. в пакете `searchfiles`.
