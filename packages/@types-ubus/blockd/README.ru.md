[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@types-ubus/blockd/README.md) | **Russian**

# `@types-ubus/blockd`

Этот пакет входит в экосистему [ucode-ts](https://github.com/alexeyandkartashov/ucode-ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode-ts/tree/master/#quick-start).

Объявления типов для объекта ubus `block`, который предоставляет служба OpenWrt `blockd`. Типы методов `block` охватывают подключение накопителей при появлении устройств, монтирование и размонтирование, сведения об устройствах и связанные операции.

```sh
npm i -D @types-ubus/blockd
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет пакет `block-mount`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode-ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет общие объявления `IUbusMethods` и предназначен **только для проверки типов**; саму службу `blockd` он не предоставляет.
