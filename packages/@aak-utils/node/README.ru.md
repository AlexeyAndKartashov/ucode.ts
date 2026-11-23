[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-utils/node/README.md) | **Russian**

# @aak-utils/node

Утилиты для Node.js, связанные с файловой системой и обработкой ошибок.

```sh
npm i @aak-utils/node
```

```ts
import { isNodeError } from '@aak-utils/node'
import { detectFileLineEnding, exists, sed, writeFileAtomic } from '@aak-utils/node/fs'
```

Пакет предназначен для Node.js и использует API файловой системы Node.js.

## Корневой экспорт

### `isNodeError(value, errorClass?)`

Предикат типа для ошибок Node.js. По умолчанию проверяет, является ли значение экземпляром `Error`, и уточняет его тип до `NodeJS.ErrnoException`, чтобы поля вроде `code` можно было безопасно проверять. При необходимости передайте более конкретный конструктор ошибки в `errorClass`.

```ts
import { isNodeError } from '@aak-utils/node'
import { readFile } from 'node:fs/promises'

try {
  await readFile('config.json')
} catch (error) {
  if (isNodeError(error) && error.code === 'ENOENT') {
    // The file does not exist
  } else {
    throw error
  }
}
```

## Подмодуль файловой системы

Импортируйте утилиты файловой системы из `@aak-utils/node/fs`.

### `exists(path)`

Асинхронно проверяет путь. Возвращает `true`, если вызов `fs.access()` успешен, и `false` только если путь не существует (`ENOENT`). Другие ошибки файловой системы, например ошибки доступа, повторно выбрасываются, а не скрываются.

### `detectFileLineEnding(filePath)`

Читает файл до первого байта перевода строки и возвращает `'\n'` или `'\r\n'` в зависимости от того, стоит ли перед ним символ возврата каретки. Если переводов строки в файле нет, возвращает `null`.

### `sed(targetPath, mapFn, opts?)`

Вызывает синхронную или асинхронную функцию для каждой строки и заменяет файл, только если его содержимое изменилось. Функция обратного вызова получает `(line, index, { isFirst, isLast })` и может вернуть:

- строку, чтобы оставить или заменить эту строку;
- массив строк, чтобы вывести несколько строк;
- `null`, чтобы удалить строку.

Во время редактирования реализация блокирует целевой файл, записывает результат во временный файл и сохраняет исходные права доступа. По умолчанию создаётся резервная копия.

| Параметр    | По умолчанию | Описание                                                              |
| ----------- | ------------ | --------------------------------------------------------------------- |
| `backup`    | `true`       | Создать рядом с исходным файлом резервную копию, если файл изменился. |
| `backupExt` | `.bak`       | Суффикс резервной копии; если точка не указана, она будет добавлена.  |

```ts
await sed('config.txt', (line) => line.replaceAll('old', 'new'), {
  backup: false,
})
```

### Атомарная запись

- `writeFileAtomic(path, data, options?)` — асинхронно записывает файл атомарно.
- `writeFileAtomicSync(path, data, options?)` — синхронный вариант.
- `WriteFileAtomicOptions` — тип параметров, повторно экспортированный из [`write-file-atomic`](https://www.npmjs.com/package/write-file-atomic).

Пакет повторно экспортирует эти реализации. Полное описание параметров и поведения записи смотрите в документации связанного пакета.
