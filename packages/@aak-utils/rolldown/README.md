**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-utils/rolldown/README.ru.md)

# @aak-utils/rolldown

Utilities for working with Rolldown output. `renameFileWithSourcemap` renames a
generated file and keeps its associated source-map file and map metadata in
sync.

```sh
npm i @aak-utils/rolldown rolldown
```

```ts
import { renameFileWithSourcemap } from '@aak-utils/rolldown'
```

This is a Node.js build-tool utility, not a Rolldown plugin. When using it in a
Rolldown project, keep the complete build configuration in
`rolldown.config.ts` at the project root, and add scripts to `package.json` to
run the build:

```json
{
  "scripts": {
    "build": "rolldown -c",
    "build:watch": "rolldown -c -w"
  }
}
```

Run `npm run build` for a one-off build or `npm run build:watch` to rebuild as
watched files change. These scripts should be run from the project root.
