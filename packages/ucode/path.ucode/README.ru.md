[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/ucode/path.ucode/README.md) | **Russian**

# `path.ucode`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Библиотека ucode с утилитами для POSIX-путей, построенная по образцу модуля Node.js `path`. Она написана на TypeScript и предназначена для рантайма **[ucode](https://ucode.mein.io/)**, а не для Node.js. В путях используется только разделитель `/`.

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode-ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

```ts
import { basename, join, normalize, resolve } from 'path.ucode'
```

Пакет поставляет `dist/path.uc.js` (ESM для ucode) и `dist/path.uc.d.ts` (типы). Каждый пакет, который импортирует его, должен обеспечить доступность этого модуля во время выполнения.

## API

### `isAbsolute(p)`

Возвращает `true`, если `p` начинается с `/`.

### `isRelative(p)`

Возвращает `true`, если `p` не начинается с `/`.

### `normalize(p)`

Схлопывает повторяющиеся разделители и сегменты `.` и `..`. Всегда возвращает нормализованную строку: для `''` результатом будет `'.'`, завершающий разделитель удаляется. У абсолютных путей `..` не поднимается выше корня.

```ts
normalize('') // '.'
normalize('a//b/./c/../d/') // 'a/b/d'
normalize('/a/../../b') // '/b'
```

### `resolve(...args)`

Разрешает сегменты справа налево, пока не встретит абсолютный путь, затем нормализует результат. Если абсолютного сегмента нет, перед результатом добавляется текущий рабочий каталог (полученный через `getcwd()` модуля `fs`); поэтому итог всегда абсолютный.

```ts
resolve('a', 'b') // '<cwd>/a/b'
resolve('a', '/b') // '/b'
```

### `relative(from, to)`

Возвращает путь от `from` до `to`. Сначала разрешаются оба аргумента. Если пути совпадают, возвращается пустая строка; в остальных случаях относительный путь возвращается без начального `./`.

```ts
relative('/a/b', '/a/c') // '../c'
relative('/a/b', '/a/b') // ''
```

### `join(...args)`

Объединяет непустые аргументы через `/` и нормализует результат. Пустые и прочие ложные значения пропускаются.

```ts
join('/a', 'b', 'c') // '/a/b/c'
join('a', '', 'b') // 'a/b'
```

### `basename(p, ext?)`

Возвращает последний сегмент нормализованного пути. Если задан `ext` и имя заканчивается на этот суффикс, суффикс удаляется.

```ts
basename('/a/b/c.txt') // 'c.txt'
basename('/a/b/c.txt', '.txt') // 'c'
```

### `extname(p)`

Возвращает расширение последнего сегмента, включая начальную точку. Возвращает `''`, если расширения нет, а также для `.` и `..`. У скрытых файлов, например `.bashrc`, расширения нет.

```ts
extname('a.tar.gz') // '.gz'
extname('.bashrc') // ''
extname('a/b/') // ''
```
