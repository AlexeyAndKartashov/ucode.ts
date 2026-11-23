[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ucode/ucode-mod-socket/README.md) | **Russian**

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

# `@types-ucode/ucode-mod-socket`

Объявления типов для модуля ucode `socket`. Он предоставляет интерфейс к API BSD-сокетов, включая разрешение адресов, опрос событий и параметры сокетов.

Пакет предназначен **только для проверки типов** и не содержит кода рантайма.

```sh
npm i -D @types-ucode/ucode-mod-socket
```

**Рантайм OpenWrt:** `ucode`, `ucode-mod-socket`. Для запуска программ ucode на маршрутизаторе нужен интерпретатор `ucode`; также установите пакет модуля, если его ещё нет. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

```ts
import { AF_INET6, IPPROTO_UDP, SOCK_DGRAM, create, sockaddr } from 'socket'

const socket = create(AF_INET6, SOCK_DGRAM, IPPROTO_UDP)
const address = sockaddr({ family: AF_INET6, address: '::1', port: 53 })
```

В OpenWrt модуль предоставляется пакетом `ucode-mod-socket`.

## Использование

О том, как настроить TypeScript для работы с пакетами объявлений типов, см. основной [README](https://github.com/alexeyandkartashov/ucode.ts#readme).

## API

### Работа с сокетами

- `create(domain?, type?, protocol?)`
- `connect(...)` и `listen(...)` — несколько вариантов для адресов Unix, IPv4 и IPv6.
- `open(fd)`, `pair(type?)`
- `poll(timeout, ...sockets)`

### Адреса

- `sockaddr(address)`
- `nameinfo(address, flags?)`
- `addrinfo(...)`

### Ошибки

`error()` и `strerror(errno)`.

### Константы

Семейства адресов (`AF_*`), типы сокетов (`SOCK_*`), протоколы (`IPPROTO_*`), флаги сообщений (`MSG_*`), параметры сокетов (`SO_*`, `IP_*`, `IPV6_*`, `TCP_*`, `PACKET_*`), флаги опроса (`POLL*`) и флаги сведений об адресах (`AI_*`, `NI_*`).

Экспортируемые типы описывают адреса, управляющие сообщения, принятые сообщения и учётные данные узлов: `IAddressInfo`, `TSocketAddress`, `TSocketAddressRaw`, `IControlMessage`, `IReceivedMessage`, `IPeerCredentials` и `TPollSpec`.
