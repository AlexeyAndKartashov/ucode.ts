# @aak-utils/rolldown

Utilities for working with Rolldown output. `renameFileWithSourcemap` renames a
generated file and keeps its associated source-map file and map metadata in
sync.

```sh
pnpm add @aak-utils/rolldown rolldown
```

```ts
import { renameFileWithSourcemap } from '@aak-utils/rolldown'
```

This is a Node.js build-tool utility, not a Rolldown plugin.
