[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-struct/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-struct`

Объявления типов для модуля ucode `struct`. Он интерпретирует строки байтов как упакованные двоичные данные.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-struct
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-struct`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { pack, unpack } from 'struct'

const buffer = pack('bhl', -13, 1234, 444555666)
const values = unpack('bhl', buffer ?? '')
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-struct`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

- `pack(format, ...values)` — упаковывает значения согласно строке формата.
- `unpack(format, input, offset?)` — считывает значения из строки байтов.
- `create(format)`, `_new(format)` — создают повторно используемый дескриптор формата `IStructFormat`.
- `buffer(initialData?)` — создаёт расширяемый буфер `IStructBuffer`.
