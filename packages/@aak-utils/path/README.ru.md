[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-utils/path/README.md) | **Russian**

# @aak-utils/path

Утилиты для работы с путями в Node.js. Пакет преобразует URL файлов в пути, форматирует пути в стиле POSIX, Windows или текущей системы, обрабатывает завершающие разделители каталогов и проверяет, является ли один каталог вложенным в другой.

```sh
npm i @aak-utils/path
```

```ts
import { formatPath, isSubDirectory } from '@aak-utils/path'
```

## API

### `__dirname(meta)`

Возвращает каталог текущего модуля. Использует `import.meta.dirname`, если рантайм его предоставляет; иначе получает путь из `meta.url`.

```ts
import { __dirname } from '@aak-utils/path'

const here = __dirname(import.meta)
```

### `formatPath(entry, opts?)`

Нормализует путь или URL файла и возвращает строку. По умолчанию сохраняет отметку каталога — завершающий разделитель.

| Параметр            | Значения                             | По умолчанию    |
| ------------------- | ------------------------------------ | --------------- |
| `type`              | `'asis'`, `'relative'`, `'absolute'` | `'asis'`        |
| `compat`            | `'portable'`, `'system'`, `'posix'`  | `'portable'`    |
| `saveDirectoryMark` | `boolean`                            | `true`          |
| `cwd`               | `string`                             | `process.cwd()` |

- `type`: `'asis'` только нормализует путь; `'absolute'` разрешает его относительно `cwd`; `'relative'` делает путь относительным к `cwd` и возвращает `'.'` для самого каталога.
- `compat`: `'portable'` использует разделитель `/`; `'system'` — разделитель текущей платформы; `'posix'` использует `/` и преобразует корень диска Windows, например `D:/`, в `/d/`.
- `saveDirectoryMark`: сохраняет завершающий разделитель, если он был во входном пути. При значении `false` разделитель удаляется.

```ts
formatPath('D:\\work\\src', { compat: 'posix' })
// '/d/work/src'

formatPath('file:///home/user/a/../b/', { compat: 'posix' })
// '/home/user/b/'

formatPath('src/../lib/index.ts', { compat: 'posix' })
// 'lib/index.ts'

formatPath('dist', { type: 'relative' })
// 'dist' (relative to process.cwd())
```

Если на вход подан URL, он преобразуется с помощью `normalizeFileUrl`; символы с процентным кодированием декодируются.

### `normalizeFileUrl(entry)`

Преобразует URL схемы `file:` или строковое представление URL в обычный путь и декодирует символы с процентным кодированием. У пути Windows удаляет начальный `/` перед обозначением диска. Остальные значения возвращаются без изменений.

```ts
normalizeFileUrl('file:///home/a%20b')
// '/home/a b'

normalizeFileUrl('file:///C:/work')
// 'C:/work'
```

### `isSubDirectory(parent, child)`

Возвращает `true`, если `child` находится внутри `parent`. Сам каталог не считается собственным подкаталогом. При сравнении путей символические ссылки не разрешаются.

```ts
isSubDirectory('/repo', '/repo/src') // true
isSubDirectory('/repo', '/repo') // false
isSubDirectory('/repo', '/repository') // false
```

### Отметки каталога

Эти функции используют завершающий разделитель как отметку «это каталог».

- `isMarkedAsDirectory(entry, sep?)` — возвращает `true`, если `entry` заканчивается на `sep`; если `sep` не задан, проверяет `/` или `\`.
- `markAsDirectory(entry, sep?)` — добавляет `/`, если отметки ещё нет. Добавляемый разделитель всегда `/`, даже если передан `sep`; параметр `sep` влияет только на проверку.
- `removeDirectoryMark(entry, sep?)` — удаляет один завершающий разделитель, если он есть.

```ts
markAsDirectory('a/b') // 'a/b/'
markAsDirectory('a/b/') // 'a/b/'
removeDirectoryMark('a/b/') // 'a/b'
```
