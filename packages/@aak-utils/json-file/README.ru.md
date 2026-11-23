[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-utils/json-file/README.md) | **Russian**

# @aak-utils/json-file

Утилита Node.js для чтения и записи файлов JSON, в том числе в необязательном сжатом формате `.zst`. `JsonFile<T>` кэширует разобранное значение и предоставляет загрузку, сохранение, проверку наличия файла и переключение между сжатым и обычным представлением.

```sh
npm i @aak-utils/json-file
```

```ts
import { JsonFile } from '@aak-utils/json-file'

const file = await JsonFile.getInstance<{ count: number }>('state.json')
const state = (await file.read()) ?? { count: 0 }
await file.save({ count: state.count + 1 })
```

Вызов `JsonFile.getInstance(path, { compressed: true })` включает сжатое хранение. Поддерживаются только значения, совместимые с JSON.
