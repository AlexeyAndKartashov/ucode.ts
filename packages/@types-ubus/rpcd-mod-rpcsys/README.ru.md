[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-rpcsys/README.md) | **Russian**

# `@types-ubus/rpcd-mod-rpcsys`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для объекта ubus `rpc-sys`, предоставляемого пакетом OpenWrt `rpcd-mod-rpcsys`. Они описывают список системных пакетов, обновление паролей, проверку возможности обновления прошивки и связанные системные операции.

```sh
npm i -D @types-ubus/rpcd-mod-rpcsys
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `rpcd-mod-rpcsys`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет общие объявления `IUbusMethods`; он не выполняет RPC-запросы и не устанавливает обновления.
