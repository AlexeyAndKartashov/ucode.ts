[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/netifd/README.md) | **Russian**

# `@types-ubus/netifd`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для API ubus службы `netifd`: объектов `network`, `network.device`, `network.interface` и `network.wireless`. Пакет предназначен **только для проверки типов** и не настраивает сетевые интерфейсы и не управляет ими во время выполнения.

```sh
npm i -D @types-ubus/netifd
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `netifd`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет общие объявления методов `IUbusMethods` и уведомлений. Он экспортирует подмодули `network`, `network.device`, `network.interface` и `network.wireless`.
