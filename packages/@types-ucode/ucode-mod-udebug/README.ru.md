[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ucode/ucode-mod-udebug/README.md) | **Russian**

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-udebug`

Объявления типов для модуля ucode `udebug`. Он записывает отладочные сообщения и трассировки сетевых пакетов в кольцевые буферы и сохраняет их в формате pcap.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-udebug
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-udebug`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { init, trace_ring } from 'udebug'

init()
const ring = trace_ring()
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-udebug`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode-ts#readme).

## API

- `init(path?, flag_auto?)`
- `create_ring(meta)`, `get_ring(match)`, `trace_ring(instance?)`
- `pcap_file(file?, args?)`, `pcap_udp(host, port, args?)`
- `foreach_packet(data, callback)`

Форматы: `FORMAT_PACKET`, `FORMAT_STRING`, `FORMAT_BLOBMSG`. Типы каналов: `DLT_ETHERNET`, `DLT_PPP`, `DLT_IEEE_802_11`, `DLT_IEEE_802_11_RADIOTAP`, `DLT_NETLINK`.
