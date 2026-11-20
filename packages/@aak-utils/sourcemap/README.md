# @aak-utils/sourcemap

Node.js utilities for working with source-map files and inline source-map
content. The package can split or join generated content and its map, merge
maps, and derive the companion `.map` filename.

```sh
pnpm add @aak-utils/sourcemap
```

```ts
import { getMapFilename, joinContentAndSourcemap, mergeSourceMaps, splitContentAndSourcemap } from '@aak-utils/sourcemap'
```

Use the exported types alongside these helpers when constructing or merging
source maps.
