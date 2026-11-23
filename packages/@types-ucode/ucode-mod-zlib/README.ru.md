[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-zlib/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-zlib`

Объявления типов для модуля ucode `zlib`. Он сжимает и распаковывает данные Zlib и gzip как одним вызовом, так и потоково.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-zlib
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-zlib`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { deflate, inflate } from 'zlib'

const compressed = deflate('hello', true)
const restored = inflate(compressed ?? '')
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-zlib`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

- `deflate(input, gzip?, level?)` — сжимает строку или доступный для чтения ресурс.
- `inflate(input)` — распаковывает данные Zlib или gzip.
- `deflater(gzip?, level?)` — создаёт потоковый дескриптор `IZlibDeflate`.
- `inflater()` — создаёт потоковый дескриптор `IZlibInflate`.

Уровни сжатия: `Z_NO_COMPRESSION`, `Z_BEST_SPEED`, `Z_BEST_COMPRESSION`, `Z_DEFAULT_COMPRESSION`. Режимы сброса: `Z_NO_FLUSH`, `Z_PARTIAL_FLUSH`, `Z_SYNC_FLUSH`, `Z_FULL_FLUSH`, `Z_FINISH`.
