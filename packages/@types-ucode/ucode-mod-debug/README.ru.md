[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-debug/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-debug`

Объявления типов для модуля ucode `debug`. Он предоставляет дампы памяти, трассировки стека, позиции в исходном коде, а также средства просмотра и изменения локальных и захваченных переменных.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-debug
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-debug`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { sourcepos, traceback } from 'debug'

const pos = sourcepos()
const frames = traceback(3)
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-debug`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

- `memdump(file)` — записывает отчёт с дампом памяти.
- `traceback(level?)` — возвращает стек вызовов типа `IStackTraceEntry[]`.
- `sourcepos()` — возвращает текущую позицию в исходном коде.
- `getinfo(value)` — описывает тип и структуру значения.
- `getlocal(level, variable)`, `setlocal(level, variable, value?)` — читают или изменяют локальную переменную в кадре стека.
- `getupval(target, variable)`, `setupval(target, variable, value)` — читают или изменяют захваченную переменную.
