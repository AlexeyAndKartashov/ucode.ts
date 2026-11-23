[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/rpcd/README.md) | **Russian**

# `@types-ubus/rpcd`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для методов и событий ubus, предоставляемых OpenWrt `rpcd`, в том числе для управления службами и init-скриптами, RPC-сессиями и конфигурацией UCI.

```sh
npm i -D @types-ubus/rpcd
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `rpcd`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет общие объявления `IUbusMethods` и предназначен **только для проверки типов**. Экспортируемые подмодули: `rc`, `session` и `uci`.
