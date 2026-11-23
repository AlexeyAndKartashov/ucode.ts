[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-log/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-log`

Объявления типов для модуля ucode `log`. Он предоставляет API syslog и OpenWrt ulog.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-log
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-log`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { INFO, LOG_DAEMON, LOG_INFO, ULOG_STDIO, ulog, ulog_open } from 'log'

ulog_open(ULOG_STDIO, LOG_DAEMON, 'example')
INFO('started')
ulog(LOG_INFO, 'value: %d', 42)
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-log`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

### syslog

- `openlog(ident?, options?, facility?)`
- `syslog(priority, format, ...args)`
- `closelog()`

Параметры: `LOG_PID`, `LOG_CONS`, `LOG_NDELAY`, `LOG_ODELAY`, `LOG_NOWAIT`. Категории: `LOG_KERN`, `LOG_USER`, `LOG_MAIL`, `LOG_DAEMON`, `LOG_AUTH`, `LOG_SYSLOG`, `LOG_LPR`, `LOG_NEWS`, `LOG_UUCP`, `LOG_CRON`, `LOG_AUTHPRIV`, `LOG_FTP` и `LOG_LOCAL0`–`LOG_LOCAL7`.

### ulog

- `ulog_open(channel?, facility?, ident?)`
- `ulog(priority, format, ...args)`
- `ulog_close()`
- `ulog_threshold(priority)`

Каналы: `ULOG_KMSG`, `ULOG_STDIO`, `ULOG_SYSLOG`. Сокращённые функции: `INFO`, `NOTE`, `WARN`, `ERR`.

### Приоритеты

`LOG_EMERG`, `LOG_ALERT`, `LOG_CRIT`, `LOG_ERR`, `LOG_WARNING`, `LOG_NOTICE`, `LOG_INFO`, `LOG_DEBUG`.
