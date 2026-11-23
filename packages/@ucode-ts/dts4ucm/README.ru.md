[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/dts4ucm/README.md) | **Russian**

# @ucode-ts/dts4ucm

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Преобразует файлы объявлений TypeScript в файлы объявлений модулей ucode (UCM). Этот инструмент для Node.js умеет создавать файл UCM из содержимого объявления, а также вычислять имена UCM и содержимое индексного файла.

```sh
npm i -D @ucode-ts/dts4ucm
```

```ts
import { dts4ucm, getUcmNameFromFilePath, isValidUcmName } from '@ucode-ts/dts4ucm'
```

Пакет экспортирует `dts4ucm`, `getUcmNameFromFilePath`, `isValidUcmName` и `getIndexDtsContent`. Чтобы встроить преобразование объявлений типов в сборку Rolldown, используйте `rolldown-plugin-dts4ucm`.
