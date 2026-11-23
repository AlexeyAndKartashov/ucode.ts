[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/dts4ucm/README.md) | **Russian**

# dts4ucm

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Публичная точка входа для инструмента преобразования объявлений типов в UCM из `@ucode-ts/dts4ucm`. Она повторно экспортирует API этого пакета под более коротким именем `dts4ucm`.

```sh
npm i -D dts4ucm
```

```ts
import { dts4ucm, getUcmNameFromFilePath } from 'dts4ucm'
```

Это инструмент сборки для Node.js. Для интеграции с Rolldown используйте `rolldown-plugin-dts4ucm`.
