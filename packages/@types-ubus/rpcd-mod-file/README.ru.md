[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@types-ubus/rpcd-mod-file/README.md) | **Russian**

# `@types-ubus/rpcd-mod-file`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Объявления типов для объекта ubus `file`, предоставляемого пакетом OpenWrt `rpcd-mod-file`. Они описывают аутентифицированные файловые операции, например `read`, `write`, `list`, `stat`, `lstat`, `md5`, `remove` и `exec`.

```sh
npm i -D @types-ubus/rpcd-mod-file
```

**Рантайм OpenWrt:** службу и API, описанные здесь, предоставляет `rpcd-mod-file`. Этот пакет содержит только типы. См. [инструкции по установке](https://github.com/alexeyandkartashov/ucode.ts/tree/master/README.md#installing-runtime-packages-on-openwrt).

Пакет дополняет `IUbusMethods` и содержит только объявления: он не выполняет файловые операции или RPC-вызовы.
