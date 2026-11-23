[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-lxc/README.md) | **Russian**

# `@types-ubus/rpcd-mod-lxc`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для объекта ubus `lxc`, предоставляемого пакетом OpenWrt `rpcd-mod-lxc`, в том числе для методов управления жизненным циклом контейнеров и получения сведений о них.

```sh
npm i -D @types-ubus/rpcd-mod-lxc
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `rpcd-mod-lxc`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет общий `IUbusMethods` и содержит только объявления; он не запускает контейнеры и не управляет ими.
