**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/ucode/openwrt.ucode/README.ru.md)

# `openwrt.ucode`

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

OpenWrt-specific utility library for the **[ucode](https://ucode.mein.io/) runtime**. It provides
TypeScript analogues of shell utilities from `/etc/rc.common`, `/lib/functions.sh`,
and selected files under `/lib/functions/*.sh`. It groups helpers for board
information, network and storage queries, users and groups, LEDs, system
metadata, configuration reloads, and simple or procd-managed services.

## Shell API counterparts

The exported API is grouped below by its OpenWrt shell source. These are API
counterparts, not drop-in shell compatibility: they use typed arguments and
return values, and some helpers extend or only partially implement the shell
behavior.

### [`/etc/rc.common`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/etc/rc.common)

- `service` (init-script command dispatcher), `procdService` (procd-managed dispatcher) — handle commands such as `start`, `stop`, `reload`, `enable`, and `status`.
- `resolveServiceName` (service-name resolution in `rc.common`) — derives the service name from the init-script path using `readlink` and `basename`.

### [`/lib/functions.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/lib/functions.sh)

- `xor` (`xor`); `data2bin` (`data_2bin`); `data2xorVal` (`data_2xor_val`); `ipcalc` (`ipcalc`).
- `getCmdlineVar` (`cmdline_get_var`); `getBoardName` (`board_name`).
- `findMtdIndex` (`find_mtd_index`); `findMtdPart` (`find_mtd_part`); `findMmcPart` (`find_mmc_part`).
- `isGroupExists` (`group_exists`); `groupAddUser` (`group_add_user`); `groupAdd` (`group_add` + `group_add_next` behavior).
- `isUserExists` (`user_exists`); `userAdd` (`user_add`; allocates a UID if omitted).
- Additional typed group helpers with no one-to-one shell equivalent: `parseGroupLine`, `defineGroup`, `serializeGroup`, `everyGroup`, `findGroup`, `groupSave`, `groupRemove`, `groupRemoveUser`.
- Additional typed user helpers with no one-to-one shell equivalent: `parsePasswdLine`, `defineUser`, `serializeUser`, `everyUser`, `findUser`, `userSave`, `userRemove`.
- `getInstRoot` (`IPKG_INSTROOT`); `withSystemLock` (lock/unlock behavior used by account helpers); `getBoard` and `getBoardNetwork` (typed access to board data).

### [`/lib/functions/network.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/lib/functions/network.sh)

- Addresses: `networkGetIpAddr` (`network_get_ipaddr`); `networkGetIpAddr6` (`network_get_ipaddr6`); `networkGetIpAddrs` (`network_get_ipaddrs`); `networkGetIpAddrs6` (`network_get_ipaddrs6`); `networkGetIpAddrsAll` (`network_get_ipaddrs_all`).
- Subnets and prefixes: `networkGetSubnet` (`network_get_subnet`); `networkGetSubnets` (`network_get_subnets`); `networkGetSubnet6` (`network_get_subnet6`); `networkGetSubnets6` (`network_get_subnets6`); `networkGetPrefix6` (`network_get_prefix6`); `networkGetPrefixes6` (`network_get_prefixes6`); `networkGetPrefixAssignment6` (`network_get_prefix_assignment6`); `networkGetPrefixAssignments6` (`network_get_prefix_assignments6`).
- Routes and DNS: `networkGetGateway` (`network_get_gateway`); `networkGetGateway6` (`network_get_gateway6`); `networkGetDnsServer` (`network_get_dnsserver`); `networkGetDnsSearch` (`network_get_dnssearch`); `networkFindWan` (`network_find_wan`); `networkFindWan6` (`network_find_wan6`).
- Interface status and device control: `networkIsUp` (`network_is_up`); `networkGetProtocol` (`network_get_protocol`); `networkGetUptime` (`network_get_uptime`); `networkGetMetric` (`network_get_metric`); `networkGetDevice` (`network_get_device`); `networkGetPhysdev` (`network_get_physdev`); `networkDeferDevice` (`network_defer_device`); `networkReadyDevice` (`network_ready_device`); `networkFlushCache` (`network_flush_cache`).

### [`/lib/functions/system.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/lib/functions/system.sh)

- Board MAC lookup: `getMacBinary` (`get_mac_binary`); `getMacLabelDt` (`get_mac_label_dt`); `getMacLabelJson` (`get_mac_label_json`); `getMacLabel` (`get_mac_label`).
- MTD/MMC: `findMtdCharDev` (`find_mtd_chardev`); `getMacAscii` (`get_mac_ascii`); `mtdGetMacAscii` (`mtd_get_mac_ascii`); `mtdGetMacEncryptedArcadyan` (`mtd_get_mac_encrypted_arcadyan`); `mtdGetMacEncryptedDeco` (`mtd_get_mac_encrypted_deco`); `mtdGetMacUciConfigUbi` (`mtd_get_mac_uci_config_ubi`); `mtdGetMacBinaryUbi` (`mtd_get_mac_binary_ubi`); `mtdGetPartSize` (`mtd_get_part_size`); `mtdGetMacText` (`mtd_get_mac_text`); `mtdGetMacBinary` (`mtd_get_mac_binary`); `mmcGetMacAscii` (`mmc_get_mac_ascii`); `mmcGetMacBinary` (`mmc_get_mac_binary`).
- MAC operations: `macAddrCanonicalize` (`macaddr_canonicalize`); `macAddrAdd` (`macaddr_add`); `macAddrGetEui` (`macaddr_geteui`); `macAddrSetBit` (`macaddr_setbit`); `macAddrUnsetBit` (`macaddr_unsetbit`); `macAddrSetBitLa` (`macaddr_setbit_la`); `macAddrUnsetBitMc` (`macaddr_unsetbit_mc`); `macAddrGenerateFromMmcCid` (`macaddr_generate_from_mmc_cid`); `macAddrRandom` (`macaddr_random`).
- `dtIsEnabled` (`dt_is_enabled`); `macToNum` and `numToMac` (additional conversion helpers with no shell equivalent).
- `mtdGetMacUciConfigUbi` and `mtdGetMacBinaryUbi` are currently stubs that report “not implemented.”

### [`/lib/functions/leds.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/lib/functions/leds.sh) and [`/etc/diag.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/base-files/files/etc/diag.sh)

- Device Tree LED helpers: `getDtLedPath` (`get_dt_led_path`); `getDtLedColorFunc` (`get_dt_led_color_func`); `getDtLed` (`get_dt_led`); `readDtInt` (no direct shell equivalent; reads Device Tree values).
- LED controls: `ledSetAttr` (`led_set_attr`); `ledTimer` (`led_timer`); `ledOn` (`led_on`); `ledOff` (`led_off`); `statusLedRestoreTrigger` (`status_led_restore_trigger`); `statusLedSetTimer` (`status_led_set_timer`); `statusLedSetHeartbeat` (`status_led_set_heartbeat`); `statusLedOn` (`status_led_on`); `statusLedOff` (`status_led_off`); `statusLedBlinkSlow` (`status_led_blink_slow`); `statusLedBlinkFast` (`status_led_blink_fast`); `statusLedBlinkPreinit` (`status_led_blink_preinit`); `statusLedBlinkFailsafe` (`status_led_blink_failsafe`); `statusLedBlinkPreinitRegular` (`status_led_blink_preinit_regular`).
- `getStatusLed` (package-specific lookup; no direct shell equivalent) resolves a DIAG LED from OpenWrt configuration/board data; `setSystemState` (`set_state` in `/etc/diag.sh`) follows its state handling.

### [`/lib/functions/procd.sh`](https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/system/procd/files/procd.sh)

- Locking: `procdIsLocked` (checks lock state; no direct shell counterpart); `procdLock` (`procd_lock`); `procdUnlock` (releases the lock; no direct shell counterpart).
- Service requests: `procdGetRunning` (`procd_running`); `procdGetStatus` (`_procd_status`); `procdSendSignal` (`procd_send_signal`); `procdSendKill` (`procd_kill`); `procdSetConfigChanged` (`procd_set_config_changed`).
- Triggers: `procdTrigger` (typed trigger builder; no direct shell counterpart); `procdRawTrigger` (`procd_add_raw_trigger`); `procdReloadCmd` and `procdRestartCmd` (command builders; no direct shell counterpart); `procdTriggerByInterface` (`procd_add_interface_trigger`); `procdReloadTriggerByInterface` (`procd_add_reload_interface_trigger`); `procdTriggerByData` (`_procd_add_data_trigger`); `procdReloadTriggerByData` (`procd_add_reload_data_trigger`); `procdTriggerByConfig` (`procd_add_config_trigger`); `procdReloadTriggerByConfig` (`procd_add_reload_trigger`); `procdTriggerByMount` (`procd_add_mount_trigger`); `procdRestartTriggerByMount` (`procd_add_restart_mount_trigger`); `procdReloadTriggerByMount` (`procd_add_reload_mount_trigger`).
- mDNS and validation: `procdMdns` (`procd_add_mdns`); `procdMdnsService` (`procd_add_mdns_service`); `uciLoadValidate` (`uci_load_validate`, built on `uci_validate_section`).
- `defineProcdServiceConfig` and `defineProcdServiceInstanceConfig` (typed config builders; no direct shell-function equivalent).

### Other OpenWrt helper

- `reloadConfig` (`/sbin/reload_config` command) invokes OpenWrt configuration reload and returns whether it succeeded.

The package's `service()` is the **init-script dispatcher from `/etc/rc.common`**;
it is not the separate `service()` start-stop-daemon helper in
`/lib/functions/service.sh`.

## Important: source is not ucode

The source in this package is still JavaScript/TypeScript targeting ucode; it is
not ready-to-run ucode. Transform it with
[`js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/js2uc)
or [`rolldown-plugin-js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/rolldown-plugin-js2uc).
Prefer the plugin: it is already integrated and configured in
[`@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown).

```sh
npm i openwrt.ucode
```

```ts
import { getBoard, networkGetIpAddr, reloadConfig } from 'openwrt.ucode'
```

The functions operate on OpenWrt system facilities and configuration; they are
not portable Node.js utilities. Review the function signatures and target
firmware requirements before invoking operations that change system state.
