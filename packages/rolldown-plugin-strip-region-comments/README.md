**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/rolldown-plugin-strip-region-comments/README.ru.md)

# rolldown-plugin-strip-region-comments

Utility and Rolldown plugin for removing region-marker comments from generated
source. Use `strip` directly on content or `stripRegionComments` in a build
configuration.

```sh
npm i -D rolldown-plugin-strip-region-comments rolldown
```

```ts
import { defineConfig } from 'rolldown'
import { stripRegionComments } from 'rolldown-plugin-strip-region-comments'

export default defineConfig({
  input: 'src/index.ts',
  plugins: [stripRegionComments()],
})
```

The package also exports `StripRegionCommentsPluginOptions`. The direct
`strip` function can return a source map when requested.
