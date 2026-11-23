[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-bpf/README.md) | **Russian**

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

> **ЗАГЛУШКА: объявления этого модуля ещё не реализованы.** Объявлен только сам модуль, поэтому его API пока не типизирован.

# `@types-ucode/ucode-mod-bpf`

Объявления типов для модуля `bpf`. Модуль загружает eBPF-модули, закреплённые карты или программы и позволяет подключать программы в качестве классификаторов TC.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-bpf
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-bpf`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

В OpenWrt модуль предоставляется пакетом `ucode-mod-bpf`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode.ts#readme).
