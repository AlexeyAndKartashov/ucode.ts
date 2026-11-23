[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-utils/cli-cache/README.md) | **Russian**

# @aak-utils/cli-cache

Утилиты Node.js для кэширования результатов обработки отдельных файлов в инструментах командной строки. `FilesCache` оборачивает `file-entry-cache`: он определяет изменения по содержимому или метаданным файла и может учитывать дополнительные данные при формировании ключа кэша.

```sh
npm i @aak-utils/cli-cache
```

```ts
import { FilesCache } from '@aak-utils/cli-cache'

const cache = new FilesCache('.cache/files.json', 'content', { version: 1 })
if (!cache.isEntryExists('src/index.ts')) {
  // Process the changed file, then record it:
  cache.updateEntry('src/index.ts')
}
```

`FilesCache` также предоставляет методы для получения дескриптора записи, удаления записи, удаления файла кэша, сверки и очистки кэша. Режим `'content'` хеширует содержимое файлов, а режим `'metadata'` использует время изменения.
