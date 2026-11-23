[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-math/README.md) | **Russian**

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-math`

Объявления типов для модуля ucode `math`. Он предоставляет математические функции из C и генератор псевдослучайных чисел.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-math
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-math`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { rand, sqrt } from 'math'

const root = sqrt(2)
const value = rand()
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-math`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode.ts#readme).

## API

- `abs(x)`, `sqrt(x)`, `exp(x)`, `log(x)`
- `sin(x)`, `cos(x)`, `atan2(y, x)`
- `pow(x, y)`
- `rand()`, `srand(seed)`
- `isnan(x)`
