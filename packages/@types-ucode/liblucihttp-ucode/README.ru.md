[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/liblucihttp-ucode/README.md) | **Russian**

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

# `@types-ucode/liblucihttp-ucode`

Объявления типов для модуля `lucihttp` рантайма [ucode](https://ucode.mein.io/). Модуль разбирает тела запросов `multipart/form-data` и `application/x-www-form-urlencoded`, а также кодирует и декодирует URL-данные.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/liblucihttp-ucode
```

**Рантайм OpenWrt:** `ucode`, `liblucihttp-ucode`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { urldecode, urlencode } from 'lucihttp'

const encoded = urlencode('hello world')
const decoded = urldecode(encoded ?? '')
```

В OpenWrt модуль предоставляется пакетом `liblucihttp-ucode`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode.ts#readme).

## API

### Парсеры

- `multipart_parser(boundary, cb?, limit?)` — разбирает тело multipart-запроса по частям. Функция обратного вызова получает тип события, текущий буфер и его длину.
- `urlencoded_parser(cb?, limit?)` — разбирает URL-кодированное тело запроса по частям.

Обе функции возвращают дескриптор парсера с методом `parse(buffer?)` либо пустое значение при ошибке.

### Кодирование

- `urlencode(input, flags?)` — флаги: `ENCODE_FULL`, `ENCODE_IF_NEEDED`, `ENCODE_SPACE_PLUS`.
- `urldecode(input, flags?)` — флаги: `DECODE_STRICT`, `DECODE_IF_NEEDED`, `DECODE_KEEP_PLUS`, `DECODE_PLUS`.

### Заголовки

`header_attribute(input, attr?)` извлекает из значения HTTP-заголовка указанный атрибут и декодирует его.
