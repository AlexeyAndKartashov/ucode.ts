[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-digest/README.md) | **Russian**

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-digest`

Объявления типов для модуля ucode `digest`. Он вычисляет хеши строк и файлов.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-digest
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-digest`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { sha256, sha256_file } from 'digest'

const fromString = sha256('hello')
const fromFile = sha256_file('/etc/hostname')
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-digest`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode.ts#readme).

## API

- Функции для строк: `md5`, `md2`, `md4`, `sha1`, `sha256`, `sha384`, `sha512`.
- Функции для файлов: `md5_file`, `md2_file`, `md4_file`, `sha1_file`, `sha256_file`, `sha384_file`, `sha512_file`.

Каждая функция возвращает хеш в виде шестнадцатеричной строки либо пустое значение при ошибке.
