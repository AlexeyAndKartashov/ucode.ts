[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-iwinfo/README.md) | **Russian**

# `@types-ubus/rpcd-mod-iwinfo`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для объекта ubus `iwinfo`, предоставляемого пакетом OpenWrt `rpcd-mod-iwinfo`. Они описывают сведения о беспроводных устройствах и радиомодулях, их состояние и результаты сканирования.

```sh
npm i -D @types-ubus/rpcd-mod-iwinfo
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `rpcd-mod-iwinfo`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Объявления дополняют общий `IUbusMethods`. Пакет предназначен **только для проверки типов** и не реализует получение сведений о беспроводной сети.
