[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/firewall4/README.md) | **Russian**

# `@types-ubus/firewall4`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для метаданных пакета OpenWrt `firewall4` и данных конфигурации его службы procd. Пакет предназначен **только для проверки типов** и не реализует функции межсетевого экрана.

```sh
npm i -D @types-ubus/firewall4
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет пакет `firewall4`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет типы `ISystemPackages` и `IUbusProcdServiceData`. Используйте его вместе с общими объявлениями OpenWrt и ubus при описании конфигурации служб.
