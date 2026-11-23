[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/ubus/README.md) | **Russian**

# `@types-ubus/ubus`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Общие объявления типов для сигнатур методов ubus, уведомлений и RPC-сессий. Другие пакеты `@types-ubus/*` используют их как основу и добавляют методы и события отдельных служб OpenWrt. Пакет предназначен **только для проверки типов**.

```sh
npm i -D @types-ubus/ubus
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `ubus`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Подмодуль `@types-ubus/ubus/types` экспортирует вспомогательные типы, например `DeclareHandler`, `DeclareHandlerWithAuth`, `UbusHandler` и `UbusEventData`. Корневая точка входа объявляет общий `IUbusMethods` и связанные глобальные интерфейсы; протокол ubus она не реализует.
