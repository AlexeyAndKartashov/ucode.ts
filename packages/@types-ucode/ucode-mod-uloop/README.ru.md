[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-uloop/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-uloop`

Объявления типов для модуля ucode `uloop`, который интегрируется с циклом событий OpenWrt [uloop](https://github.com/openwrt/libubox/blob/master/uloop.h).

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-uloop
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-uloop`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { end, init, run, timer } from 'uloop'

init()
timer(1000, () => {
  print('tick\n')
  end()
})
run()
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-uloop`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

### Управление циклом

`init()`, `run(timeout?)`, `running()`, `cancelling()`, `end()`, `done()`.

### Источники событий

- `timer(timeout, callback)` — одноразовый таймер (`ILoopTimer`).
- `interval(timeout, callback)` — повторяющийся таймер (`ILoopInterval`).
- `handle(fd, events, callback)` — наблюдатель за файловым дескриптором (`ILoopHandle`).
- `process(...)` — дочерний процесс (`ILoopProcess`, `ILoopPipe`).
- `task(...)` — фоновая задача (`ILoopTask`).
- `signal(signo, handler)` — обработчик сигнала (`ILoopSignal`).

`guard(handler?)` получает или задаёт обработчик исключений; `error()` возвращает последнюю ошибку.

Флаги: `ULOOP_READ`, `ULOOP_WRITE`, `ULOOP_EDGE_TRIGGER`, `ULOOP_BLOCKING`.
