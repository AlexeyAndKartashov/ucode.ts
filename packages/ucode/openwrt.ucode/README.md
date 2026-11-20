# openwrt.ucode

OpenWrt-specific utility library for the **ucode runtime**. It groups helpers
for board information, network and storage queries, users and groups, LEDs,
system metadata, configuration reloads, and simple or procd-managed services.

```sh
pnpm add openwrt.ucode
```

```ts
import { getBoard, networkGetIpAddr, reloadConfig } from 'openwrt.ucode'
```

The functions operate on OpenWrt system facilities and configuration; they are
not portable Node.js utilities. Review the function signatures and target
firmware requirements before invoking operations that change system state.
