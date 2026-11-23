[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-html/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-html`

Объявления типов для модуля ucode `html`. Он разбирает HTML на токены, а также кодирует и декодирует HTML-сущности.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-html
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-html`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { TEXT, entitydecode, entityencode, tokenize } from 'html'

const text = entitydecode('&lt;p&gt;')
const html = entityencode('<p>')

tokenize('<p>Hello</p>', (type, value) => {
  if (type === TEXT) print(value)
})
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-html`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

### Типы токенов

`TEXT`, `RAW`, `OPEN`, `ATTR`, `CLOSE`, `COMMENT`, `CDATA`, `PROCINST`, `EOF`.

### Функции

- `tokenize(input, callback)` — вызывает `callback(type, value)` для каждого токена.
- `striptags(input)` — удаляет теги из строки.
- `entitydecode(input, loose?)` — декодирует HTML-сущности.
- `entityencode(input, quote?)` — кодирует HTML-сущности.
