# ucode-lib-openwrt

OpenWrt-specific utility library for the **ucode runtime**. It groups helpers
for board information, network and storage queries, users and groups, LEDs,
system metadata, configuration reloads, and simple or procd-managed services.

```sh
pnpm add ucode-lib-openwrt
```

```ts
import { getBoard, networkGetIpAddr, reloadConfig } from 'ucode-lib-openwrt'
```

The functions operate on OpenWrt system facilities and configuration; they are
not portable Node.js utilities. Review the function signatures and target
firmware requirements before invoking operations that change system state.
