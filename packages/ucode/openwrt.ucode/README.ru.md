[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/openwrt.ucode/README.md) | **Russian**

# `openwrt.ucode`

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Библиотека утилит OpenWrt для рантайма **[ucode](https://ucode.mein.io/)**. Она предоставляет TypeScript-аналоги shell-утилит из `/etc/rc.common`, `/lib/functions.sh` и некоторых файлов `/lib/functions/*.sh`. В пакет входят функции для получения сведений о плате, сети и хранилище, работы с пользователями и группами, светодиодами и системными метаданными, перезагрузки конфигурации, а также управления простыми службами и службами под управлением procd.

## Аналоги shell-функций OpenWrt

Публичный API сгруппирован по исходным shell-файлам OpenWrt. Это аналоги API, а не полная совместимость с shell: здесь используются типизированные аргументы и возвращаемые значения, а некоторые функции расширяют shell-вариант или реализуют его лишь частично.

### [`/etc/rc.common`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/etc/rc.common)

- `service` (диспетчер команд init-скрипта), `procdService` (ветка диспетчера для procd) — обрабатывают команды `start`, `stop`, `reload`, `enable`, `status` и другие.
- `resolveServiceName` (логика определения имени службы в `rc.common`) — извлекает имя службы из пути init-скрипта с помощью `readlink` и `basename`.

### [`/lib/functions.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/lib/functions.sh)

- `xor` (`xor`); `data2bin` (`data_2bin`); `data2xorVal` (`data_2xor_val`); `ipcalc` (`ipcalc`).
- `getCmdlineVar` (`cmdline_get_var`); `getBoardName` (`board_name`).
- `findMtdIndex` (`find_mtd_index`); `findMtdPart` (`find_mtd_part`); `findMmcPart` (`find_mmc_part`).
- `isGroupExists` (`group_exists`); `groupAddUser` (`group_add_user`); `groupAdd` (поведение `group_add` и `group_add_next`).
- `isUserExists` (`user_exists`); `userAdd` (`user_add`; автоматически выделяет UID, если он не задан).
- Дополнительные типизированные функции групп без прямого shell-аналога: `parseGroupLine`, `defineGroup`, `serializeGroup`, `everyGroup`, `findGroup`, `groupSave`, `groupRemove`, `groupRemoveUser`.
- Дополнительные типизированные функции пользователей без прямого shell-аналога: `parsePasswdLine`, `defineUser`, `serializeUser`, `everyUser`, `findUser`, `userSave`, `userRemove`.
- `getInstRoot` (`IPKG_INSTROOT`); `withSystemLock` (блокировка для функций работы с учётными записями); `getBoard` и `getBoardNetwork` (типизированный доступ к данным платы).

### [`/lib/functions/network.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/lib/functions/network.sh)

- Адреса: `networkGetIpAddr` (`network_get_ipaddr`); `networkGetIpAddr6` (`network_get_ipaddr6`); `networkGetIpAddrs` (`network_get_ipaddrs`); `networkGetIpAddrs6` (`network_get_ipaddrs6`); `networkGetIpAddrsAll` (`network_get_ipaddrs_all`).
- Подсети и префиксы: `networkGetSubnet` (`network_get_subnet`); `networkGetSubnets` (`network_get_subnets`); `networkGetSubnet6` (`network_get_subnet6`); `networkGetSubnets6` (`network_get_subnets6`); `networkGetPrefix6` (`network_get_prefix6`); `networkGetPrefixes6` (`network_get_prefixes6`); `networkGetPrefixAssignment6` (`network_get_prefix_assignment6`); `networkGetPrefixAssignments6` (`network_get_prefix_assignments6`).
- Маршруты и DNS: `networkGetGateway` (`network_get_gateway`); `networkGetGateway6` (`network_get_gateway6`); `networkGetDnsServer` (`network_get_dnsserver`); `networkGetDnsSearch` (`network_get_dnssearch`); `networkFindWan` (`network_find_wan`); `networkFindWan6` (`network_find_wan6`).
- Состояние интерфейса и управление устройством: `networkIsUp` (`network_is_up`); `networkGetProtocol` (`network_get_protocol`); `networkGetUptime` (`network_get_uptime`); `networkGetMetric` (`network_get_metric`); `networkGetDevice` (`network_get_device`); `networkGetPhysdev` (`network_get_physdev`); `networkDeferDevice` (`network_defer_device`); `networkReadyDevice` (`network_ready_device`); `networkFlushCache` (`network_flush_cache`).

### [`/lib/functions/system.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/lib/functions/system.sh)

- Получение MAC платы: `getMacBinary` (`get_mac_binary`); `getMacLabelDt` (`get_mac_label_dt`); `getMacLabelJson` (`get_mac_label_json`); `getMacLabel` (`get_mac_label`).
- MTD/MMC: `findMtdCharDev` (`find_mtd_chardev`); `getMacAscii` (`get_mac_ascii`); `mtdGetMacAscii` (`mtd_get_mac_ascii`); `mtdGetMacEncryptedArcadyan` (`mtd_get_mac_encrypted_arcadyan`); `mtdGetMacEncryptedDeco` (`mtd_get_mac_encrypted_deco`); `mtdGetMacUciConfigUbi` (`mtd_get_mac_uci_config_ubi`); `mtdGetMacBinaryUbi` (`mtd_get_mac_binary_ubi`); `mtdGetPartSize` (`mtd_get_part_size`); `mtdGetMacText` (`mtd_get_mac_text`); `mtdGetMacBinary` (`mtd_get_mac_binary`); `mmcGetMacAscii` (`mmc_get_mac_ascii`); `mmcGetMacBinary` (`mmc_get_mac_binary`).
- Операции с MAC: `macAddrCanonicalize` (`macaddr_canonicalize`); `macAddrAdd` (`macaddr_add`); `macAddrGetEui` (`macaddr_geteui`); `macAddrSetBit` (`macaddr_setbit`); `macAddrUnsetBit` (`macaddr_unsetbit`); `macAddrSetBitLa` (`macaddr_setbit_la`); `macAddrUnsetBitMc` (`macaddr_unsetbit_mc`); `macAddrGenerateFromMmcCid` (`macaddr_generate_from_mmc_cid`); `macAddrRandom` (`macaddr_random`).
- `dtIsEnabled` (`dt_is_enabled`); `macToNum` и `numToMac` (дополнительные преобразования без shell-аналога).
- UBI-функции `mtdGetMacUciConfigUbi` и `mtdGetMacBinaryUbi` пока являются заглушками («not implemented»).

### [`/lib/functions/leds.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/lib/functions/leds.sh) и [`/etc/diag.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/etc/diag.sh)

- Работа с LED в Device Tree: `getDtLedPath` (`get_dt_led_path`); `getDtLedColorFunc` (`get_dt_led_color_func`); `getDtLed` (`get_dt_led`); `readDtInt` (прямого shell-аналога нет; чтение значений Device Tree).
- Управление LED: `ledSetAttr` (`led_set_attr`); `ledTimer` (`led_timer`); `ledOn` (`led_on`); `ledOff` (`led_off`); `statusLedRestoreTrigger` (`status_led_restore_trigger`); `statusLedSetTimer` (`status_led_set_timer`); `statusLedSetHeartbeat` (`status_led_set_heartbeat`); `statusLedOn` (`status_led_on`); `statusLedOff` (`status_led_off`); `statusLedBlinkSlow` (`status_led_blink_slow`); `statusLedBlinkFast` (`status_led_blink_fast`); `statusLedBlinkPreinit` (`status_led_blink_preinit`); `statusLedBlinkFailsafe` (`status_led_blink_failsafe`); `statusLedBlinkPreinitRegular` (`status_led_blink_preinit_regular`).
- `getStatusLed` (специальный поиск DIAG LED; прямого shell-аналога нет); `setSystemState` (`set_state` в `/etc/diag.sh`).

### [`/lib/functions/procd.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/procd/files/procd.sh)

- Блокировки: `procdIsLocked` (проверка блокировки; прямого shell-аналога нет); `procdLock` (`procd_lock`); `procdUnlock` (снятие блокировки; прямого shell-аналога нет).
- Запросы к службам: `procdGetRunning` (`procd_running`); `procdGetStatus` (`_procd_status`); `procdSendSignal` (`procd_send_signal`); `procdSendKill` (`procd_kill`); `procdSetConfigChanged` (`procd_set_config_changed`).
- Триггеры: `procdTrigger` (типизированный построитель; прямого shell-аналога нет); `procdRawTrigger` (`procd_add_raw_trigger`); `procdReloadCmd` и `procdRestartCmd` (построители команд; прямых shell-аналогов нет); `procdTriggerByInterface` (`procd_add_interface_trigger`); `procdReloadTriggerByInterface` (`procd_add_reload_interface_trigger`); `procdTriggerByData` (`_procd_add_data_trigger`); `procdReloadTriggerByData` (`procd_add_reload_data_trigger`); `procdTriggerByConfig` (`procd_add_config_trigger`); `procdReloadTriggerByConfig` (`procd_add_reload_trigger`); `procdTriggerByMount` (`procd_add_mount_trigger`); `procdRestartTriggerByMount` (`procd_add_restart_mount_trigger`); `procdReloadTriggerByMount` (`procd_add_reload_mount_trigger`).
- mDNS и проверка конфигурации: `procdMdns` (`procd_add_mdns`); `procdMdnsService` (`procd_add_mdns_service`); `uciLoadValidate` (`uci_load_validate`, построена на `uci_validate_section`).
- `defineProcdServiceConfig` и `defineProcdServiceInstanceConfig` (типизированные построители конфигурации; прямых shell-функций-аналогов нет).

### Остальное

- `reloadConfig` (команда `/sbin/reload_config`) перезагружает конфигурацию OpenWrt и возвращает признак успешного выполнения.

Функция `service()` в этом пакете — диспетчер init-скриптов из **`/etc/rc.common`**. Это не одноимённая вспомогательная функция `service()` для start-stop-daemon из `/lib/functions/service.sh`.

## Важно: исходный код ещё не является кодом ucode

Исходники этого пакета написаны на JavaScript/TypeScript с расчётом на ucode; их нельзя запускать в ucode напрямую. Преобразуйте их с помощью [`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc/README.ru.md) или [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc/README.ru.md). Рекомендуется плагин: он уже интегрирован и настроен в [`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown/README.ru.md).

```sh
npm i openwrt.ucode
```

```ts
import { getBoard, networkGetIpAddr, reloadConfig } from 'openwrt.ucode'
```

Функции обращаются к системным возможностям и конфигурации OpenWrt; это не утилиты Node.js. Перед вызовом операций, изменяющих состояние системы, проверьте сигнатуры функций и требования целевой прошивки.
