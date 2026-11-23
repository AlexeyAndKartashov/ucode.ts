[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/rolldown-plugin-strip-region-comments/README.md) | **Russian**

# rolldown-plugin-strip-region-comments

Утилита и плагин Rolldown для удаления из сгенерированного кода комментариев-маркеров областей. Используйте функцию `strip` непосредственно для текста либо `stripRegionComments` в конфигурации сборки.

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

Пакет также экспортирует тип `StripRegionCommentsPluginOptions`. Функция `strip` может дополнительно вернуть карту исходного кода, если это указано в параметрах.
