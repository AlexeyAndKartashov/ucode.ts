[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/rolldown-plugin-dts4ucm/README.md) | **Russian**

# rolldown-plugin-dts4ucm

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Плагин Rolldown, который во время сборки преобразует сгенерированные объявления TypeScript в объявления модулей ucode (UCM).

```sh
npm i -D rolldown-plugin-dts4ucm rolldown
```

```ts
import { defineConfig } from 'rolldown'
import { dts4ucm } from 'rolldown-plugin-dts4ucm'

export default defineConfig({
  input: 'src/index.ts',
  plugins: [dts4ucm()],
})
```

Пакет экспортирует `dts4ucm` (в исходном API также называется `dts4ucmPlugin`) и тип `Dts4UcmPluginOptions`. Это инструмент сборки для Node.js; создаваемые файлы UCM предназначены для ucode.

Полную документацию по преобразованию объявлений типов см. в [README `@ucode-ts/dts4ucm`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/dts4ucm/README.ru.md).
